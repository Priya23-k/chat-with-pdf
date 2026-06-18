const fs = require("fs");
const pdfParse = require("pdf-parse");

async function test() {
  // List PDFs in public folder
  const files = fs.readdirSync("public").filter(f => f.endsWith(".pdf"));
  console.log("PDFs found:", files);
  
  if (files.length > 0) {
    const buffer = fs.readFileSync(`public/${files[0]}`);
    console.log("File size:", buffer.length);
    
    try {
      const data = await pdfParse(buffer);
      console.log("Pages:", data.numpages);
      console.log("Text length:", data.text.length);
      console.log("=== FIRST 500 CHARS ===");
      console.log(data.text.substring(0, 500));
      console.log("=== LAST 500 CHARS ===");
      console.log(data.text.substring(data.text.length - 500));
    } catch(e) {
      console.log("pdf-parse error:", e.message);
    }
  } else {
    console.log("No PDF in public folder. Copy your resume there first.");
  }
}

test();