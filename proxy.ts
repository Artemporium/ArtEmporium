import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

// Keeps everyone but the admin out of /admin and /api/admin.
// (Every admin Server Action and API route checks the session again.)
const ADMIN_COOKIE = "ae_admin";

async function isAdmin(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const loggedIn = await isAdmin(req);

  if (pathname === "/admin/login") {
    if (!loggedIn) return NextResponse.next();
    const from = req.nextUrl.searchParams.get("from");
    const dest = from?.startsWith("/admin") && !from.startsWith("/admin/login") ? from : "/admin";
    return NextResponse.redirect(new URL(dest, req.url));
  }

  if (loggedIn) return NextResponse.next();

  if (pathname.startsWith("/api/admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const login = new URL("/admin/login", req.url);
  login.searchParams.set("from", pathname + search);
  const res = NextResponse.redirect(login);
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
