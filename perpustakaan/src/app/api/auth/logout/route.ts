import { clearSession } from "@/lib/auth-helper";
import { NextResponse } from "next/server";

export async function POST() {
  await clearSession();
  return NextResponse.json({ success: true });
}
