import { requireUser } from "@/lib/server/account";
import { apiError, json, readBody } from "@/lib/server/http";
import { createOrder, orderResponse } from "@/lib/server/orders";
import { ownedOrder, reconcileOrder } from "@/lib/server/payments";

export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    const user = await requireUser(true);
    return json(await createOrder(user, body));
  } catch (error) { return apiError(error); }
}

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const order = await ownedOrder(user.id, new URL(request.url).searchParams.get("reference"));
    return json(orderResponse(await reconcileOrder(order)));
  } catch (error) { return apiError(error); }
}
