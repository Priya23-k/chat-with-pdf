import OpenAI from "openai";
import Document, { IDocumentChunk } from "../db/models/Document";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface SearchResult extends IDocumentChunk {
  similarity: number;
}

export async function similaritySearch(
  documentId: string,
  query: string,
  k: number = 5
): Promise<SearchResult[]> {
  try {
    // 1. Generate embedding for the query
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: query,
    });

    const queryEmbedding = embeddingResponse.data[0].embedding;

    // 2. Get document with chunks
    const document = await Document.findById(documentId);

    if (!document) {
      throw new Error("Document not found");
    }

    if (!document.chunks || document.chunks.length === 0) {
      throw new Error("Document has no processed chunks");
    }

    // 3. Calculate cosine similarity for each chunk
    const results: SearchResult[] = document.chunks.map((chunk: any) => ({
      ...chunk.toObject(),
      similarity: cosineSimilarity(queryEmbedding, chunk.embedding),
    }));

    // 4. Sort by similarity (highest first) and return top K
    results.sort((a, b) => b.similarity - a.similarity);

    return results.slice(0, k);
  } catch (error: any) {
    console.error("Similarity search error:", error);
    throw new Error(`Search failed: ${error.message}`);
  }
}

function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error("Vectors must have same length");
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    magnitudeA += vecA[i] * vecA[i];
    magnitudeB += vecB[i] * vecB[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (magnitudeA * magnitudeB);
}