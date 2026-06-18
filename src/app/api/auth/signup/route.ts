import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import User from "@/lib/db/models/User";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { name, email, password } = await req.json();
    
    if (!name || !email || !password) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }
    
    const exists = await User.findOne({ email });
    if (exists) return NextResponse.json({ error: "Email taken" }, { status: 409 });
    
    const user = await User.create({ name, email, password });
    const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, { expiresIn: "7d" });
    
    const res = NextResponse.json({ user: { id: user._id, name, email } }, { status: 201 });
    res.cookies.set("auth-token", token, {
      httpOnly: true, secure: false, sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, path: "/",
    });
    return res;
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}