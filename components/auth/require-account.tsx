import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { clerkEnabled } from "@/lib/auth-config";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function RequireAccount({ children, path, searchParams }: { children: React.ReactNode; path: string; searchParams?: SearchParams }) {
  if (!clerkEnabled) return <p className="min-h-72 py-16 text-xs text-muted">Secure account access is temporarily unavailable. Please try again later.</p>;
  const { userId } = await auth();
  if (!userId) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams ? await searchParams : {})) {
      if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
      else if (value !== undefined) params.set(key, value);
    }
    const destination = `${path}${params.size ? `?${params}` : ""}`;
    redirect(`/sign-in?${new URLSearchParams({ redirect: destination })}`);
  }
  return children;
}
