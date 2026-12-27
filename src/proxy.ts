import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (
    pathname.startsWith("/dev-portal") &&
    process.env.ENABLE_DEV_PORTAL !== "true"
  ) {
    return new NextResponse("Not found", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-robots-tag": "noindex, nofollow",
      },
    });
  }

  const response = NextResponse.next();
  if (pathname.startsWith("/editor") || pathname.startsWith("/client-editor")) {
    response.headers.set("x-robots-tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/dev-portal/:path*", "/editor/:path*", "/client-editor/:path*"],
};
