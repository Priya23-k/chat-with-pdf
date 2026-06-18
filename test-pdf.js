const fs = require('fs');
const buffer = fs.readFileSync('public/priya-resume.pdf');
async function test() {
  try {
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(buffer);
    console.log('SUCCESS! Text length:', data.text.length);
    console.log('First 200 chars:', data.text.substring(0, 200));
  } catch(e) {
    console.log('pdf-parse failed:', e.message);
    // Try raw
    const raw = buffer.toString('utf-8');
    console.log('Raw text length:', raw.length);
    console.log('First 200 chars:', raw.substring(0, 200));
  }
}
test();
