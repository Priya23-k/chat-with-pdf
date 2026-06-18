import mongoose, { Schema } from "mongoose";

const ChunkSchema = new Schema({
  content: { type: String, required: true },
  embedding: { type: [Number], required: true },
  pageNumber: Number,
  chunkIndex: { type: Number, required: true },
});

const DocumentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  originalName: { type: String },
  fileType: { type: String, enum: ["pdf", "docx", "txt"], required: true },
  fileUrl: { type: String, required: true },
  fullText: { type: String, default: "" },  // ← MUST HAVE THIS
  chunks: [ChunkSchema],
  chunkCount: { type: Number, default: 0 },
  pageCount: { type: Number, default: 0 },
  status: { type: String, enum: ["processing", "ready", "failed"], default: "processing" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Document || mongoose.model("Document", DocumentSchema);