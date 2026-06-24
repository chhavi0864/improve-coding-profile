// api/chat.js — Vercel serverless function
const GEMINI_MODEL = process.env.DEFAULT_MODEL || 'gemini-2.5-flash';

function getValidGeminiModel(model) {
  if (model && typeof model === 'string' && model.toLowerCase().startsWith('gemini-')) {
    return model;
  }
  return GEMINI_MODEL;
}

async function callGemini(endpoint, body) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured.');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${endpoint}?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText || response.statusText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned an empty response.');
  return text;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages, model } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Missing or invalid messages array in request body.' });
  }

  const targetModel = getValidGeminiModel(model);

  let systemInstruction = '';
  const contents = [];

  for (const m of messages) {
    if (m.role === 'system') {
      systemInstruction = systemInstruction ? systemInstruction + '\n' + m.content : m.content;
    } else {
      const roleMap = { user: 'user', assistant: 'model', model: 'model' };
      contents.push({ role: roleMap[m.role] || 'user', parts: [{ text: m.content }] });
    }
  }

  const body = { contents };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  try {
    const rawResponse = await callGemini(`${targetModel}:generateContent`, body);
    const cleaned = rawResponse.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    return res.json({ text: cleaned });
  } catch (err) {
    return res.status(500).json({ error: `Gemini chat failed: ${err.message}` });
  }
}
