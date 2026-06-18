import mongoose, { Schema, Document } from "mongoose";

export interface ICitation {
  chunkIndex: number;
  pageNumber?: number;
  content: string;
}

export interface IMessage {
  role: "user" | "assistant";
  content: string;
  citations?: ICitation[];
  createdAt: Date;
}

export interface IChat extends Document {
  userId: mongoose.Types.ObjectId;
  documentId: mongoose.Types.ObjectId;
  title: string;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const CitationSchema = new Schema<ICitation>(
  {
    chunkIndex: { type: Number, required: true },
    pageNumber: { type: Number },
    content: { type: String, required: true },
  },
  { _id: false }
);

const MessageSchema = new Schema<IMessage>(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: { type: String, required: true },
    citations: [CitationSchema],
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ChatSchema = new Schema<IChat>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    documentId: {
      type: Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },
    title: {
      type: String,
      default: "New Chat",
      maxlength: [100, "Title too long"],
    },
    messages: [MessageSchema],
  },
  { timestamps: true }
);

// Compound indexes for efficient queries
ChatSchema.index({ userId: 1, updatedAt: -1 });
ChatSchema.index({ documentId: 1, createdAt: -1 });

export default mongoose.models.Chat ||
  mongoose.model<IChat>("Chat", ChatSchema);