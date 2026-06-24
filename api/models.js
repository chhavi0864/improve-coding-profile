// api/models.js — Vercel serverless function
export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const hasKey = !!process.env.GEMINI_API_KEY;
  return res.json({
    running: hasKey,
    models: hasKey
      ? [
          { name: 'gemini-2.5-flash' },
          { name: 'gemini-2.5-pro' },
          { name: 'gemini-2.0-flash' },
          { name: 'gemini-3.5-flash' },
        ]
      : [],
    error: hasKey ? null : 'GEMINI_API_KEY is not configured in Vercel environment variables',
  });
}
