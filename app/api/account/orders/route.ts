import { requireUser } from "@/lib/server/account";
import { apiError, json } from "@/lib/server/http";
import { customerOrders, orderFilters } from "@/lib/server/customer-orders";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { filter, page } = orderFilters(new URL(request.url));
    return json(await customerOrders(user.id, filter, page));
  } catch (error) { return apiError(error); }
}
