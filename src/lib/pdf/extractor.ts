import mammoth from "mammoth";

export async function extractText(
  buffer: Buffer,
  fileType: string
): Promise<{ text: string; pageCount: number }> {

  if (fileType === "txt") {
    return { text: buffer.toString("utf-8"), pageCount: 1 };
  }

  if (fileType === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return { text: result.value, pageCount: 1 };
  }

  if (fileType === "pdf") {
    return new Promise((resolve) => {
      try {
        const PDFParser = require("pdf2json");
        const pdfParser = new PDFParser();

        pdfParser.on("pdfParser_dataError", (err: any) => {
          console.error("pdf2json error:", err);
          resolve({ text: "PDF parsing failed", pageCount: 0 });
        });

        pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
          try {
            let allText = "";
            const pages = pdfData?.Pages || [];
            
            console.log(`pdf2json: ${pages.length} pages`);

            for (let pageNum = 0; pageNum < pages.length; pageNum++) {
              const page = pages[pageNum];
              const texts = (page.Texts || []) as any[];
              
              // Sort by Y position (top to bottom), then X position (left to right)
              texts.sort((a: any, b: any) => {
                const yDiff = a.y - b.y;
                if (Math.abs(yDiff) > 0.5) return yDiff;
                return a.x - b.x;
              });
              
              let pageText = "";
              let currentY = -1;
              
              for (const item of texts) {
                const raw = item.R?.[0]?.T || "";
                const str = safeDecode(raw);
                
                if (!str.trim()) continue;
                
                // New line if Y position changed significantly
                if (currentY !== -1 && Math.abs(item.y - currentY) > 0.5) {
                  pageText += "\n";
                } else if (currentY !== -1) {
                  pageText += " ";
                }
                
                pageText += str;
                currentY = item.y;
              }
              
              if (pageText.trim()) {
                allText += pageText.trim() + "\n\n";
              }
            }

            // Apply fixes
            let finalText = fixSpacing(allText);

            console.log(`Extracted: ${finalText.length} chars`);
            if (finalText.length > 0) {
              console.log(`Preview: ${finalText.substring(0, 150)}`);
            }

            resolve({ text: finalText, pageCount: pages.length });
          } catch (e: any) {
            resolve({ text: "Error processing PDF data: " + e.message, pageCount: 0 });
          }
        });

        pdfParser.parseBuffer(buffer);
      } catch (err: any) {
        resolve({ text: "PDF error: " + err.message, pageCount: 0 });
      }
    });
  }

  throw new Error("Unsupported file type");
}

// Safe URI decoder
function safeDecode(str: string): string {
  try {
    return decodeURIComponent(str);
  } catch {
    return str.replace(/%/g, "");
  }
}

// Fix spacing issues in extracted text
function fixSpacing(text: string): string {
  if (!text) return "";
  
  let fixed = text;
  
  // Fix single character spacing: "E m o t i o n a l" → "Emotional"
  // Pattern: single letter followed by space repeated
  fixed = fixed.replace(/\b(?:([a-zA-Z]) ){2,}([a-zA-Z])\b/g, (match) => {
    return match.replace(/\s+/g, "");
  });
  
  // Fix: "i mp act" → "impact"
  fixed = fixed.replace(/\b([a-z]) ([a-z]) ([a-z])\b/gi, "$1$2$3");
  fixed = fixed.replace(/\b([a-z]) ([a-z])\b/gi, "$1$2");
  
  // Fix lowercase followed by uppercase: "aB.Tech" → "a B.Tech"
  fixed = fixed.replace(/([a-z])([A-Z])/g, "$1 $2");
  
  // Fix period without space: "applications.I'm" → "applications. I'm"
  fixed = fixed.replace(/\.([A-Z])/g, ". $1");
  
  // Fix comma without space
  fixed = fixed.replace(/,([A-Za-z])/g, ", $1");
  
  // Fix colon without space
  fixed = fixed.replace(/:(\d)/g, ": $1");
  
  // Fix multiple spaces
  fixed = fixed.replace(/[ \t]+/g, " ");
  
  // Fix bullet points
  fixed = fixed.replace(/•/g, "\n•");
  
  // Fix too many newlines
  fixed = fixed.replace(/\n{3,}/g, "\n\n");
  
  // Fix newline with space
  fixed = fixed.replace(/\n\s+/g, "\n");
  
  return fixed.trim();
}