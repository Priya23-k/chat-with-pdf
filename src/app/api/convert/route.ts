
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { text, format, filename } = await req.json();
  
  switch (format) {
    case "txt":
      return new NextResponse(text, {
        headers: {
          "Content-Type": "text/plain",
          "Content-Disposition": `attachment; filename="${filename}.txt"`,
        },
      });
    
    case "md":
      return new NextResponse(text, {
        headers: {
          "Content-Type": "text/markdown",
          "Content-Disposition": `attachment; filename="${filename}.md"`,
        },
      });
    
    case "html":
      const html = `<!DOCTYPE html><html><head><title>${filename}</title></head><body><pre style="white-space:pre-wrap;font-family:Georgia,serif;max-width:800px;margin:40px auto;line-height:1.8">${text.replace(/</g, "&lt;")}</pre></body></html>`;
      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html",
          "Content-Disposition": `attachment; filename="${filename}.html"`,
        },
      });
    
    default:
      return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
  }
}