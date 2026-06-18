import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import Chat from "@/lib/db/models/Chat";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    
    const token = req.cookies.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    
    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get("documentId");
    
    const query: any = { userId: decoded.userId };
    if (documentId) query.documentId = documentId;
    
    const chats = await Chat.find(query).sort({ updatedAt: -1 }).limit(10);
    
    return NextResponse.json({ chats });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    
    const token = req.cookies.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { documentId } = await req.json();
    
    const chat = await Chat.create({
      userId: decoded.userId,
      documentId,
      title: "New Chat",
      messages: [],
    });
    
    return NextResponse.json({ chat }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}