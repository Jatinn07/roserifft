import "server-only";
import { auth, clerkClient, currentUser, type User } from "@clerk/nextjs/server";
import { and, desc, eq, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { userAddresses, users } from "@/db/schema/users";
import type { AccountData, AddressInput, DeliveryAddress, OrderProfile } from "@/lib/account-types";
import { HttpError } from "./http";

export function profileResponse(user: typeof users.$inferSelect): OrderProfile {
  return { firstName: user.firstName ?? "", lastName: user.lastName ?? "", name: [user.firstName, user.lastName].filter(Boolean).join(" "), email: user.email, phone: (user.mobile ?? "").replace(/^\+91/, ""), username: user.username ?? "", isVerified: user.isVerified };
}

export function addressResponse(address: typeof userAddresses.$inferSelect): DeliveryAddress {
  return { id: address.id, label: address.label, name: address.recipientName, phone: address.mobile.replace(/^\+91/, ""), street: address.addressLine1, apartment: address.addressLine2 ?? "", city: address.city, state: address.state, pincode: address.pincode, countryCode: address.countryCode, isDefault: address.isDefault };
}

export async function syncClerkUser(user: User) {
  const email = user.emailAddresses.find((email) => email.id === user.primaryEmailAddressId);
  if (!email) throw new HttpError(409, "Add a primary email address to your Clerk account before continuing.");
  const metadataName = typeof user.unsafeMetadata.fullName === "string" ? user.unsafeMetadata.fullName.trim().split(/\s+/) : [];
  const metadataMobile = typeof user.unsafeMetadata.mobileNumber === "string" ? user.unsafeMetadata.mobileNumber : "";
  const phone = metadataMobile || user.phoneNumbers.find((phone) => phone.id === user.primaryPhoneNumberId)?.phoneNumber || "";
  const values = {
    clerkId: user.id, firstName: (user.firstName || metadataName[0] || "").slice(0, 100) || null,
    lastName: (user.lastName || metadataName.slice(1).join(" ") || "").slice(0, 100) || null,
    username: user.username, email: email.emailAddress.toLowerCase().trim(),
    mobile: /^\+[1-9][0-9]{7,14}$/.test(phone) ? phone : null,
    isVerified: email.verification?.status === "verified", clerkCreatedAt: new Date(user.createdAt), clerkUpdatedAt: new Date(user.updatedAt),
    lastSignInAt: user.lastSignInAt ? new Date(user.lastSignInAt) : null,
  };
  const db = getDb();
  const [saved] = await db.insert(users).values(values).onConflictDoUpdate({ target: users.clerkId, set: { ...values, updatedAt: new Date() }, setWhere: lte(users.clerkUpdatedAt, values.clerkUpdatedAt) }).returning();
  if (saved) return saved;
  const [existing] = await db.select().from(users).where(eq(users.clerkId, user.id));
  return existing;
}

export async function requireUser(sync = false) {
  const { userId } = await auth();
  if (!userId) throw new HttpError(401, "Sign in to continue.");
  if (!sync) {
    const [existing] = await getDb().select().from(users).where(eq(users.clerkId, userId));
    if (existing) return existing;
  }
  const clerkUser = await currentUser();
  if (!clerkUser || clerkUser.id !== userId) throw new HttpError(401, "Sign in to continue.");
  return syncClerkUser(clerkUser);
}

export async function accountData(user: typeof users.$inferSelect): Promise<AccountData> {
  const addresses = await getDb().select().from(userAddresses).where(eq(userAddresses.userId, user.id)).orderBy(desc(userAddresses.isDefault), desc(userAddresses.createdAt));
  return { profile: profileResponse(user), addresses: addresses.map(addressResponse) };
}

export async function updateProfile(clerkId: string, profile: { firstName: string; lastName: string; name: string; mobile: string }) {
  const client = await clerkClient();
  const existing = await client.users.getUser(clerkId);
  const user = await client.users.updateUser(clerkId, { firstName: profile.firstName, lastName: profile.lastName || null, unsafeMetadata: { ...existing.unsafeMetadata, fullName: profile.name, mobileNumber: profile.mobile } });
  return syncClerkUser(user);
}

export async function saveAddress(userId: string, input: AddressInput, addressId?: string) {
  return getDb().transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");
    const addresses = await tx.select().from(userAddresses).where(eq(userAddresses.userId, userId));
    const existing = addressId ? addresses.find((address) => address.id === addressId) : undefined;
    if (addressId && !existing) throw new HttpError(404, "This address could not be found.");
    if (!addressId && addresses.length >= 20) throw new HttpError(400, "You can save up to 20 addresses. Edit or remove an existing address first.");
    const isDefault = input.isDefault || !addresses.length || existing?.isDefault || false;
    if (isDefault) await tx.update(userAddresses).set({ isDefault: false }).where(eq(userAddresses.userId, userId));
    const values = { userId, label: input.label, recipientName: input.name, mobile: `+91${input.phone}`, addressLine1: input.street, addressLine2: input.apartment || null, city: input.city, state: input.state, pincode: input.pincode, countryCode: "IN", isDefault };
    const [saved] = existing
      ? await tx.update(userAddresses).set(values).where(and(eq(userAddresses.id, addressId!), eq(userAddresses.userId, userId))).returning()
      : await tx.insert(userAddresses).values(values).returning();
    return addressResponse(saved);
  });
}

export async function deleteAddress(userId: string, addressId: string) {
  return getDb().transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update");
    const [removed] = await tx.delete(userAddresses).where(and(eq(userAddresses.id, addressId), eq(userAddresses.userId, userId))).returning();
    if (!removed) throw new HttpError(404, "This address could not be found.");
    if (removed.isDefault) {
      const [next] = await tx.select().from(userAddresses).where(eq(userAddresses.userId, userId)).orderBy(desc(userAddresses.createdAt)).limit(1);
      if (next) await tx.update(userAddresses).set({ isDefault: true }).where(eq(userAddresses.id, next.id));
    }
  });
}
