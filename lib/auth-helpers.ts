export function safeAuthRedirect(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\r\n]/.test(value)) return "/collections";
  const url = new URL(value, "https://roserift.local");
  if (url.origin !== "https://roserift.local" || /^\/(sign-in|sign-up|sso-callback|complete-profile)(\/|$)/.test(url.pathname)) return "/collections";
  return `${url.pathname}${url.search}${url.hash}`;
}

export function authErrorMessage(error: unknown) {
  if (error && typeof error === "object") {
    const value = error as { longMessage?: string; message?: string; errors?: { longMessage?: string; message?: string }[] };
    return value.errors?.[0]?.longMessage || value.errors?.[0]?.message || value.longMessage || value.message || "Please try again.";
  }
  return "Something went wrong. Please try again.";
}

export function checkAuthResult(result: { error: unknown }) {
  if (result.error) throw new Error(authErrorMessage(result.error));
}
