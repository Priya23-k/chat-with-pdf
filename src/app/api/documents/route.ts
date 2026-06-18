import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import User from "@/lib/db/models/User";
import Document from "@/lib/db/models/Document";
import { extractText } from "@/lib/pdf/extractor";
import { chunkAndEmbed } from "@/lib/pdf/chunker";
import jwt from "jsonwebtoken";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    // Get user from token
    const token = req.cookies.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = await User.findById(decoded.userId);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Get file from form
    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    // Check file type
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["pdf", "docx", "txt"].includes(ext)) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const filename = `${uuidv4()}.${ext}`;
    const filepath = path.join(uploadDir, filename);
    await writeFile(filepath, buffer);
    const fileUrl = `/uploads/${filename}`;

    // Create document record
    const document = await Document.create({
        userId: user._id,
        name: file.name.replace(/\.[^/.]+$/, ""),
        originalName: file.name,
        fileType: ext,
        fileUrl,
        status: "processing",
    });

    // Process in background
    processDocument(document._id, buffer, ext).catch(console.error);

    return NextResponse.json({ document }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// async function processDocument(docId: string, buffer: Buffer, fileType: string) {
//   await connectDB();
//   try {
//     console.log(`Processing ${fileType} document: ${docId}`);
    
//     const { text, pageCount } = await extractText(buffer, fileType);
//     console.log(`Extracted ${text.length} chars, ${pageCount} pages`);
    
//     if (!text || text.trim().length === 0) {
//       throw new Error("No text could be extracted from the document");
//     }
    
//     const chunks = await chunkAndEmbed(text, pageCount);
//     console.log(`Created ${chunks.length} chunks with embeddings`);
    
//     await Document.findByIdAndUpdate(docId, {
//       chunks,
//       chunkCount: chunks.length,
//       pageCount,
//       status: "ready",
//     });
    
//     console.log(`Document ${docId} is ready!`);
//   } catch (e: any) {
//     console.error("Processing failed:", e.message);
//     await Document.findByIdAndUpdate(docId, { status: "failed" });
//   }
// }
async function processDocument(docId: string, buffer: Buffer, fileType: string) {
  await connectDB();
  try {
    console.log(`Processing ${fileType}: ${docId}`);
    const { text, pageCount } = await extractText(buffer, fileType);
    console.log(`Extracted ${text.length} chars, ${pageCount} pages`);
    
    // Save full text first
    await Document.findByIdAndUpdate(docId, { 
      fullText: text,  // ← ADD THIS
      pageCount 
    });
    
    const chunks = await chunkAndEmbed(text, pageCount);
    console.log(`Created ${chunks.length} chunks`);
    
    await Document.findByIdAndUpdate(docId, { 
      chunks, 
      chunkCount: chunks.length, 
      status: "ready" 
    });
    console.log("Document ready!");
  } catch (e: any) {
    console.error("Processing failed:", e.message);
    await Document.findByIdAndUpdate(docId, { status: "failed" });
  }
}

export async function GET(req: NextRequest) {
  await connectDB();

  const token = req.cookies.get("auth-token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
  const documents = await Document.find({ userId: decoded.userId })
    .select("-chunks")
    .sort({ createdAt: -1 });

  return NextResponse.json({ documents });
}