import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { decrypt } from "@/lib/session"

export async function middleware(request: NextRequest) {
  const cookie = request.cookies.get("session_agrimatch")?.value

  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    if (!cookie) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
    try {
      await decrypt(cookie)
    } catch (error) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}


