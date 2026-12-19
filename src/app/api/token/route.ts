import { headers } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ message: "Authentication required" }, { status: 401 });

  const secret = process.env.JWT_SECRET;
  if (!secret) return NextResponse.json({ message: "Token service is not configured" }, { status: 503 });

  const token = jwt.sign(
    { email: session.user.email, role: session.user.role },
    secret,
    { subject: session.user.id, expiresIn: "15m", issuer: "red-thread-client" },
  );

  return NextResponse.json({ token, expiresIn: 900 }, { headers: { "Cache-Control": "no-store" } });
}
