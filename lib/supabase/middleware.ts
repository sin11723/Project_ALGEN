import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

export async function updateSession(request: NextRequest) {
  // Stub middleware: pass through without modifying the request/response.
  // Add your Supabase auth/session handling here if needed later.
  return NextResponse.next()
}