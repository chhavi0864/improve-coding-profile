require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const geminiService = require('./geminiService');

const app = express();
const PORT = process.env.PORT || 3000;
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());
app.use(express.static(process.cwd(), {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.css') || filePath.endsWith('.js')) {
      res.setHeader('Cache-Control', 'no-store');
    }
  }
}));

// Log incoming request info
app.use((req, res, next) => {
  console.log(`[Server Log] ${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

/**
 * Route to check Gemini API status and retrieve available models.
 */
app.get('/api/models', async (req, res) => {
  console.log('[Server Log] Checking status of Gemini API key...');
  const hasKey = !!process.env.GEMINI_API_KEY;
  return res.json({
    running: hasKey,
    models: hasKey ? [
      { name: 'gemini-2.5-flash' },
      { name: 'gemini-2.5-pro' },
      { name: 'gemini-2.0-flash' },
      { name: 'gemini-3.5-flash' }
    ] : [],
    error: hasKey ? null : 'GEMINI_API_KEY is not configured in .env'
  });
});

/**
 * Route to generate text completions (used for Roadmap generation and Replanning).
 */
app.post('/api/generate', async (req, res) => {
  const { prompt, systemInstruction, model } = req.body;
  const targetModel = model || DEFAULT_MODEL;

  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt in request body.' });
  }

  console.log('\n--- [Gemini Generate Request] ---');
  console.log(`Model being used: ${targetModel}`);
  console.log(`Prompt preview: "${prompt.substring(0, 100)}..."`);
  if (systemInstruction) {
    console.log(`System Instruction: "${systemInstruction}"`);
  }

  try {
    const rawResponse = await geminiService.generate(prompt, targetModel, systemInstruction);
    
    console.log('\n--- [Gemini Raw Response Received] ---');
    console.log(rawResponse);
    
    const cleanedResponse = rawResponse.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    
    console.log('\n--- [Gemini Final Cleaned Response Sent to Frontend] ---');
    console.log(cleanedResponse);
    console.log('------------------------------------\n');

    return res.json({ text: cleanedResponse });
  } catch (error) {
    console.error('[Server Log] Gemini generate failed:', error.message);
    return res.status(500).json({ error: `Gemini generation failed: ${error.message}` });
  }
});

/**
 * Route for chat completions with conversational history (used for AI Tutor).
 */
app.post('/api/chat', async (req, res) => {
  const { messages, model } = req.body;
  const targetModel = model || DEFAULT_MODEL;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Missing or invalid messages array in request body.' });
  }

  console.log('\n--- [Gemini Chat Request] ---');
  console.log(`Model being used: ${targetModel}`);
  console.log(`Messages Count: ${messages.length}`);
  const lastMessage = messages[messages.length - 1];
  console.log(`Last User Message: "${lastMessage ? lastMessage.content : ''}"`);

  try {
    const rawResponse = await geminiService.chat(messages, targetModel);

    console.log('\n--- [Gemini Raw Chat Response Received] ---');
    console.log(rawResponse);

    const cleanedResponse = rawResponse.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

    console.log('\n--- [Gemini Final Cleaned Chat Response Sent to Frontend] ---');
    console.log(cleanedResponse);
    console.log('---------------------------------\n');

    return res.json({ text: cleanedResponse });
  } catch (error) {
    console.error('[Server Log] Gemini chat failed:', error.message);
    return res.status(500).json({ error: `Gemini chat failed: ${error.message}` });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
  console.log(`Default Gemini model set to: ${DEFAULT_MODEL}`);
});

