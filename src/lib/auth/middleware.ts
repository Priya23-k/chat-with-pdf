import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./jwt";

const COOKIE_NAME = "auth-token";

export function authenticateRequest(req: NextRequest): {
  userId: string;
  error?: never;
} | {
  userId?: never;
  error: NextResponse;
} {
  const token = req.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      ),
    };
  }

  try {
    const decoded = verifyToken(token);
    return { userId: decoded.userId };
  } catch {
    return {
      error: NextResponse.json(
        { error: "Invalid or expired token. Please log in again." },
        { status: 401 }
      ),
    };
  }
}