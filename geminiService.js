// geminiService.js – Lightweight wrapper for Google Gemini API using native fetch
require('dotenv').config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL   = process.env.GEMINI_MODEL   || 'gemini-2.5-flash'; // default fast model

if (!GEMINI_API_KEY) {
  console.warn('GEMINI_API_KEY is not set in .env – Gemini fallback will be disabled.');
}

/**
 * Helper to call Gemini REST API.
 * @param {string} endpoint - API endpoint after /v1beta/models/ (e.g., `${model}:generateContent`).
 * @param {object} body - JSON body for the POST request.
 * @returns {Promise<string>} - Generated text response.
 */
async function callGemini(endpoint, body) {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured. Set GEMINI_API_KEY in .env');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${endpoint}?key=${GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText || response.statusText}`);
  }
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }
  return text;
}

function getValidGeminiModel(model) {
  if (model && typeof model === 'string' && model.toLowerCase().startsWith('gemini-')) {
    return model;
  }
  return GEMINI_MODEL;
}

/**
 * Generate a single completion via Gemini.
 * @param {string} prompt - User prompt.
 * @param {string} [model=GEMINI_MODEL] - Model name.
 * @param {string} [systemInstruction] - Optional system instruction.
 * @returns {Promise<string>}
 */
async function generate(prompt, model = GEMINI_MODEL, systemInstruction = '') {
  const geminiModel = getValidGeminiModel(model);
  console.log(`[Gemini Service] Sending generate request to model: ${geminiModel}`);
  
  const body = {
    contents: [
      { role: 'user', parts: [{ text: prompt }] }
    ]
  };

  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  return await callGemini(`${geminiModel}:generateContent`, body);
}

/**
 * Chat completion with history, compatible with Ollama message format.
 * @param {Array<{role:string, content:string}>} messages - Message history.
 * @param {string} [model=GEMINI_MODEL]
 * @returns {Promise<string>}
 */
async function chat(messages, model = GEMINI_MODEL) {
  const geminiModel = getValidGeminiModel(model);
  console.log(`[Gemini Service] Sending chat request to model: ${geminiModel}. Message count: ${messages.length}`);
  
  let systemInstruction = '';
  const contents = [];

  for (const m of messages) {
    if (m.role === 'system') {
      if (systemInstruction) {
        systemInstruction += '\n' + m.content;
      } else {
        systemInstruction = m.content;
      }
    } else {
      const roleMap = { user: 'user', assistant: 'model', model: 'model' };
      contents.push({
        role: roleMap[m.role] || 'user',
        parts: [{ text: m.content }]
      });
    }
  }

  const body = { contents };
  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  return await callGemini(`${geminiModel}:generateContent`, body);
}

module.exports = { generate, chat };
