import ollama from "ollama";
import Document from "@/lib/db/models/Document";

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length === 0 || b.length === 0) return 0;

  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  const result = dot / (Math.sqrt(magA) * Math.sqrt(magB));
  return isNaN(result) ? 0 : result;
}

export async function generateAnswer(
  documentId: string,
  question: string
): Promise<{ answer: string; citations: any[] }> {

  console.log(`\n=== Question: "${question}" ===`);

  const doc = await Document.findById(documentId);
  if (!doc || !doc.chunks || doc.chunks.length === 0) {
    return { answer: "No document content found. Please upload a valid document.", citations: [] };
  }

  console.log(`Document has ${doc.chunks.length} chunks`);

  // Generate query embedding
  const queryEmbed = await ollama.embed({
    model: "nomic-embed-text",
    input: question,
  });

  const queryVector = queryEmbed.embeddings[0];

  // Score all chunks
  const scored = doc.chunks.map((chunk: any) => {
    const score = cosineSimilarity(queryVector, chunk.embedding);
    return { chunk, score };
  });

  // Sort by score (highest first)
  scored.sort((a: any, b: any) => b.score - a.score);

  console.log("Top 5 similarity scores:");
  scored.slice(0, 5).forEach((s: any, i: number) => {
    console.log(`  ${i + 1}. Score: ${s.score.toFixed(4)} - "${s.chunk.content.substring(0, 50)}..."`);
  });

  // Detect question type
  const isListQuestion = /list|all|six|name all|what are all|every|each idea/i.test(question);
  const isCompareQuestion = /compare|difference|vs|versus|both|between/i.test(question);
  const isRankQuestion = /rank|#1|highest|top|best|first|number one/i.test(question);
  const isSummaryQuestion = /summarize|summary|overview|brief|what is this about/i.test(question);

  // Adjust parameters based on question type
  const chunksToTake = (isListQuestion || isCompareQuestion) ? 6 : 3;
  const similarityThreshold = (isListQuestion || isCompareQuestion) ? 0.12 : 0.2;
  const contextSize = (isListQuestion || isCompareQuestion) ? 700 : 450;

  const topChunks = scored
    .filter((s: any) => s.score > similarityThreshold)
    .slice(0, chunksToTake);

  if (topChunks.length === 0) {
    console.log("No chunks above threshold. Best score:", scored[0]?.score);

    if (scored[0] && scored[0].score > 0.08) {
      console.log("Using best available chunk");
      topChunks.push(scored[0]);
    } else {
      return {
        answer: "I couldn't find that information in the document.",
        citations: []
      };
    }
  }

  // Build context from top chunks
  const context = topChunks
    .map((s: any, i: number) => `[Section ${i + 1}]:\n${s.chunk.content.substring(0, contextSize)}`)
    .join("\n\n---\n\n");

  // Build citations
  const citations = topChunks.map((s: any) => ({
    chunkIndex: s.chunk.chunkIndex,
    pageNumber: s.chunk.pageNumber,
    content: s.chunk.content.substring(0, 150) + "...",
  }));

  console.log(`Sending ${context.length} chars to LLM (${topChunks.length} chunks)`);

  // Build appropriate system prompt based on question type
  let systemPrompt = "You are a precise document reader. Read the provided document sections and answer accurately.";

  if (isListQuestion) {
    systemPrompt = `You are a precise document reader. TASK: Extract a COMPLETE LIST.

The document contains a list of items with names and scores.

INSTRUCTIONS:
1. Find ALL items in the list
2. Return them in EXACT order with EXACT scores
3. Format each item on a new line like: "Name - Score"
4. Include EVERY item - do not skip any
5. Only use information FROM the document
6. Do NOT add notes or explanations

Example format:
Mori - 9.2/10
Atlas - 9.0/10
Kindling - 9.0/10`;
  } else if (isCompareQuestion) {
    systemPrompt = `You are a precise document reader. TASK: Compare TWO specific items.

The document describes startup ideas with clear descriptions.

INSTRUCTIONS:
1. First, describe what the FIRST item is (use the document's exact description)
2. Then, describe what the SECOND item is (use the document's exact description)
3. Note similarities
4. Note differences

CRITICAL: Each idea has a name and description like "Name – Description". Use the EXACT description from the document. Do NOT make up what an idea is about.`;
  } else if (isRankQuestion) {
    systemPrompt = `You are a precise document reader. TASK: Find the highest ranked item.

INSTRUCTIONS:
1. Find the ranking in the document
2. Return the EXACT name and score of the #1 item
3. Be specific: "X ranked #1 with score Y"`;
  } else if (isSummaryQuestion) {
    systemPrompt = `You are a precise document reader. TASK: Summarize the document.

INSTRUCTIONS:
1. Identify the main topics/sections in the document
2. List them with brief descriptions
3. Be specific about what content is covered
4. Use bullet points`;
  } else {
    systemPrompt = `You are a precise document reader. TASK: Answer a specific question.

INSTRUCTIONS:
1. Find the EXACT answer in the document
2. Return just the answer - be brief
3. If the answer is a number, return just the number
4. If the answer is a name, return just the name
5. If not found, say "Not found in document"
6. Do NOT add explanations`;
  }

  // Generate answer
  const response = await ollama.chat({
    model: "llama3.1:8b",
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: `Document Content:\n${context}\n\nQuestion: ${question}\n\nAnswer:`,
      },
    ],
    options: {
      num_predict: isListQuestion ? 300 : isCompareQuestion ? 250 : isSummaryQuestion ? 200 : 120,
      temperature: 0,
      num_ctx: 2048,
    },
  });

  const answer = response.message.content.trim();
  console.log(`Answer (${answer.length} chars): ${answer.substring(0, 200)}...`);

  return { answer, citations };
}