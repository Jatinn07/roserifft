import { parseAddress, validId } from "@/lib/account-validation";
import { accountData, deleteAddress, requireUser, saveAddress } from "@/lib/server/account";
import { apiError, checkOrigin, HttpError, json, readBody } from "@/lib/server/http";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    if (!validId(id)) throw new HttpError(400, "Choose a valid address.");
    const body = await readBody(request);
    let address: ReturnType<typeof parseAddress>;
    try { address = parseAddress(body); } catch (error) { throw new HttpError(400, (error as Error).message); }
    await saveAddress(user.id, address, id);
    return json(await accountData(user));
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const user = await requireUser();
    checkOrigin(request);
    const { id } = await context.params;
    if (!validId(id)) throw new HttpError(400, "Choose a valid address.");
    await deleteAddress(user.id, id);
    return json(await accountData(user));
  } catch (error) { return apiError(error); }
}
