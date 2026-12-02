
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((request) => {
  const pathname = request.nextUrl.pathname;
  const userRole = request.auth?.user?.role;

  // Redirect authenticated users away from login
  if (pathname === "/login" && userRole) {
    switch (userRole) {
      case "employee":
        return NextResponse.redirect(
          new URL("/dashboard/employee", request.url)
        );

      case "reader":
        return NextResponse.redirect(
          new URL("/dashboard/reader", request.url)
        );

      case "admin":
        return NextResponse.redirect(
          new URL("/dashboard/admin", request.url)
        );

      default:
        return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Restrict employee access
  if (
    userRole === "employee" &&
    (pathname.startsWith("/dashboard/reader") ||
      pathname.startsWith("/dashboard/admin"))
  ) {
    return NextResponse.redirect(
      new URL("/unauthorized", request.url)
    );
  }

  // Restrict reader access
  if (
    userRole === "reader" &&
    (pathname.startsWith("/dashboard/employee") ||
      pathname.startsWith("/dashboard/admin"))
  ) {
    return NextResponse.redirect(
      new URL("/unauthorized", request.url)
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
