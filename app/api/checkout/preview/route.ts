export async function POST() {
  return Response.json({ error: "Checkout has been updated. Refresh the page to place your order." }, { status: 410 });
}
