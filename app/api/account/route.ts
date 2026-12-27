import { accountData, requireUser, updateProfile } from "@/lib/server/account";
import { apiError, HttpError, json, readBody } from "@/lib/server/http";
import { parseProfile } from "@/lib/account-validation";

export async function GET() {
  try { return json(await accountData(await requireUser(true))); }
  catch (error) { return apiError(error); }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = await readBody(request);
    let profile: ReturnType<typeof parseProfile>;
    try { profile = parseProfile(body); } catch (error) { throw new HttpError(400, (error as Error).message); }
    return json(await accountData(await updateProfile(user.clerkId, profile)));
  } catch (error) { return apiError(error); }
}
