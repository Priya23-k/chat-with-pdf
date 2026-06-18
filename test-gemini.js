const { GoogleGenerativeAI } = require('@google/generative-ai');

// REPLACE with your actual API key
const API_KEY = process.env.GEMINI_API_KEY;

async function test() {
  // Test embedding with different model names
  const models = ['embedding-001', 'text-embedding-004', 'models/embedding-001', 'models/text-embedding-004'];
  
  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.embedContent('Hello');
      console.log(`✅ ${modelName} works!`);
    } catch(e) {
      console.log(`❌ ${modelName}: ${e.message.substring(0, 80)}`);
    }
  }
}

test();