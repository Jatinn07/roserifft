import { requireUser } from "@/lib/server/account";
import { apiError, json } from "@/lib/server/http";
import { customerOrder } from "@/lib/server/customer-orders";

export async function GET(_request: Request, context: { params: Promise<{ reference: string }> }) {
  try {
    const user = await requireUser();
    const { reference } = await context.params;
    return json(await customerOrder(user.id, reference));
  } catch (error) { return apiError(error); }
}
