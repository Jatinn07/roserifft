import type { AddressInput } from "./account-types";

function field(body: Record<string, unknown>, name: string, max: number, required = true) {
  const value = body[name];
  if (value == null && !required) return "";
  if (typeof value !== "string") throw new Error(`Enter a valid ${name}.`);
  const text = value.trim();
  if ((required && !text) || text.length > max) throw new Error(`Enter a valid ${name}.`);
  return text;
}

export function parseProfile(body: Record<string, unknown>) {
  const name = field(body, "name", 200);
  const phone = field(body, "phone", 20).replace(/^\+91/, "");
  if (!/^[6-9][0-9]{9}$/.test(phone)) throw new Error("Enter a valid 10-digit mobile number.");
  const [firstName, ...lastName] = name.split(/\s+/);
  if (firstName.length > 100 || lastName.join(" ").length > 100) throw new Error("Your name is too long.");
  return { name, firstName, lastName: lastName.join(" "), phone, mobile: `+91${phone}` };
}

export function parseAddress(body: Record<string, unknown>): AddressInput {
  const phone = field(body, "phone", 20).replace(/^\+91/, "");
  const pincode = field(body, "pincode", 20);
  const label = field(body, "label", 20);
  if (!/^[6-9][0-9]{9}$/.test(phone)) throw new Error("Enter a valid 10-digit mobile number.");
  if (!/^[1-9][0-9]{5}$/.test(pincode)) throw new Error("Enter a valid 6-digit Indian PIN code.");
  if (!["Home", "Work", "Other"].includes(label)) throw new Error("Choose Home, Work, or Other for the address label.");
  if (body.countryCode != null && body.countryCode !== "IN") throw new Error("Delivery is currently available within India.");
  if (body.isDefault != null && typeof body.isDefault !== "boolean") throw new Error("The default address selection is invalid.");
  return { label, phone, pincode, name: field(body, "name", 100), street: field(body, "street", 200), apartment: field(body, "apartment", 120, false), city: field(body, "city", 100), state: field(body, "state", 100), countryCode: "IN", isDefault: body.isDefault === true };
}

export function validId(id: string) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id); }
