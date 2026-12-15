import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAdminEmail } from "@/features/auth/admin-emails";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: { path?: string; maxAge?: number }) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: { path?: string }) {
          response.cookies.set({ name, value: "", ...options, maxAge: 0 });
        }
      }
    }
  );

  // Only keeps the session fresh (refreshes an expired access token and
  // writes the cookies). Pages and actions do the real check (requireUser).
  // getClaims verifies locally, so this costs a network call only on refresh.
  const { data } = await supabase.auth.getClaims();

  // An extra fence in front of admin pages (each page and action still calls requireAdminUser).
  if (request.nextUrl.pathname.startsWith("/admin")) {
    const email = typeof data?.claims?.email === "string" ? data.claims.email : null;
    if (!data?.claims?.sub) {
      const signIn = new URL("/auth/sign-in", request.url);
      signIn.searchParams.set("redirect", request.nextUrl.pathname);
      return NextResponse.redirect(signIn);
    }
    if (!isAdminEmail(email)) return NextResponse.redirect(new URL("/", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/practice/:path*", "/profile/:path*", "/admin/:path*", "/admin", "/billing/:path*"]
};
