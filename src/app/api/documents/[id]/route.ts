import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import Document from "@/lib/db/models/Document";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const token = req.cookies.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    const document = await Document.findById(id);
    
    if (!document) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ document });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    console.log("PUT request - ID:", id);
    console.log("PUT request - fullText length:", body.fullText?.length);

    const updated = await Document.findByIdAndUpdate(
      id,
      { fullText: body.fullText },
      { new: true }
    );

    if (!updated) {
      console.log("Document not found");
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    console.log("Document updated successfully. New fullText length:", updated.fullText?.length);
    return NextResponse.json({ success: true, document: updated });
  } catch (error: any) {
    console.error("PUT error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}