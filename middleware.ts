import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

function parseAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const protectedRoutes = ["/dashboard", "/score-entry", "/draw-results", "/admin"];
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    return NextResponse.redirect(url);
  }

  // Admin-only route guard
  if (pathname.startsWith("/admin")) {
    const adminEmails = parseAdminEmails();
    const userEmail = user?.email?.toLowerCase();
    const isAdmin = adminEmails.length > 0 && !!userEmail && adminEmails.includes(userEmail);

    if (!isAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = user ? "/dashboard" : "/auth";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/score-entry/:path*", "/draw-results/:path*", "/admin/:path*"],
};
