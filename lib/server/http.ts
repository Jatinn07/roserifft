import "server-only";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function readBody(request: Request) {
  checkOrigin(request);
  if (!request.headers.get("content-type")?.includes("application/json")) throw new HttpError(415, "Please submit JSON data.");
  const text = await request.text();
  if (text.length > 12000) throw new HttpError(413, "The submitted data is too large.");
  try {
    const body = JSON.parse(text);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return body as Record<string, unknown>;
  } catch { throw new HttpError(400, "The submitted data is invalid."); }
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) throw new HttpError(403, "This request is not allowed.");
}

export function apiError(error: unknown) {
  if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status, headers: { "Cache-Control": "no-store" } });
  return Response.json({ error: "We couldn’t complete your request. Please try again." }, { status: 500, headers: { "Cache-Control": "no-store" } });
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
