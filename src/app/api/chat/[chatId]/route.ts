import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import Chat from "@/lib/db/models/Chat";
import { generateAnswer } from "@/lib/rag/chain";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    await connectDB();

    const token = req.cookies.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { chatId } = await params;
    const body = await req.json();
    const message = body.message;

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const chat = await Chat.findOne({ _id: chatId, userId: decoded.userId });
    if (!chat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }
    // Generate AI response
    console.log("Generating answer for:", message);
    const { answer, citations } = await generateAnswer(
      chat.documentId.toString(),
      message
    );
    // Add user message
    chat.messages.push({ 
      role: "user", 
      content: message, 
      createdAt: new Date()  // ← Make sure this is here
    });

    // Add AI message
    chat.messages.push({
      role: "assistant",
      content: answer,
      citations,
      createdAt: new Date(),  // ← Make sure this is here
    });

    // Auto-title
    if (chat.messages.filter((m: any) => m.role === "user").length === 1) {
      chat.title = message.substring(0, 50);
    }

    await chat.save();

    const lastMessage = chat.messages[chat.messages.length - 1];

    return NextResponse.json({ message: lastMessage });
  } catch (e: any) {
    console.error("Chat error:", e.message);
    return NextResponse.json(
      { error: "Failed to process message: " + e.message },
      { status: 500 }
    );
  }
}