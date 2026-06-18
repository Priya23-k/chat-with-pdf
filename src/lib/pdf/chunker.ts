import ollama from "ollama";

export async function chunkAndEmbed(text: string, pageCount: number) {
  const CHUNK_SIZE = 200; // Small chunks for precise topic separation

  // Split by double newlines first (respects document structure)
  const sections = text.split(/\n\n+/).filter(s => s.trim().length > 10);

  const chunks: string[] = [];

  for (const section of sections) {
    // If section is small enough, keep as one chunk
    if (section.length <= CHUNK_SIZE) {
      chunks.push(section.trim());
    } else {
      // Split large sections by single newlines
      const lines = section.split(/\n/).filter(l => l.trim().length > 10);
      let current = "";

      for (const line of lines) {
        if ((current + " " + line).length > CHUNK_SIZE && current.length > 0) {
          chunks.push(current.trim());
          current = line;
        } else {
          current += (current ? " " : "") + line;
        }
      }
      if (current.trim()) chunks.push(current.trim());
    }
  }

  console.log(`Split into ${chunks.length} chunks from ${pageCount} pages`);

  // Generate embeddings
  const results: any[] = [];

  for (let i = 0; i < chunks.length; i++) {
    console.log(`Embedding ${i + 1}/${chunks.length}`);

    try {
      const response = await ollama.embed({
        model: "nomic-embed-text",
        input: chunks[i].substring(0, 500),
      });

      results.push({
        content: chunks[i],
        pageNumber: Math.floor((i / chunks.length) * pageCount) + 1,
        chunkIndex: i,
        embedding: response.embeddings[0],
      });
    } catch (e: any) {
      console.log(`Chunk ${i} failed: ${e.message}`);
    }
  }

  console.log(`Generated ${results.length} embeddings`);
  return results;
}