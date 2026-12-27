import { parseAddress } from "@/lib/account-validation";
import { accountData, requireUser, saveAddress } from "@/lib/server/account";
import { apiError, HttpError, json, readBody } from "@/lib/server/http";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await readBody(request);
    let address: ReturnType<typeof parseAddress>;
    try { address = parseAddress(body); } catch (error) { throw new HttpError(400, (error as Error).message); }
    const saved = await saveAddress(user.id, address);
    return json({ ...await accountData(user), savedAddressId: saved.id }, 201);
  } catch (error) { return apiError(error); }
}
