import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

const CLIENT_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 heures
const ADMIN_MAX_AGE_MS = 60 * 60 * 1000; // 1 heure

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
    const maxAgeMs = isAdminRoute ? ADMIN_MAX_AGE_MS : CLIENT_MAX_AGE_MS;
    const cookieName = isAdminRoute ? "zoe_admin_login_at" : "zoe_login_at";

    const loginAtCookie = request.cookies.get(cookieName)?.value;
    const now = Date.now();

    if (!loginAtCookie) {
      // Premiere visite depuis ce correctif : on demarre le compteur maintenant.
      response.cookies.set(cookieName, String(now), {
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    } else {
      const loginAt = parseInt(loginAtCookie, 10);
      if (!Number.isNaN(loginAt) && now - loginAt > maxAgeMs) {
        await supabase.auth.signOut();
        response.cookies.delete("zoe_login_at");
        response.cookies.delete("zoe_admin_login_at");
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.searchParams.set("expired", "1");
        return NextResponse.redirect(url);
      }
    }
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
