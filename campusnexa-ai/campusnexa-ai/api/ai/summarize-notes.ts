// Vercel Serverless Function — Server-Side AI Notes Summarizer
// Reads GEMINI_API_KEY or OPENAI_API_KEY from server-side environment variables only.

import type { ApiRequest, ApiResponse } from '../_lib/supabaseAdmin';

declare const process: { env: Record<string, string | undefined> };

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as {
      title?: string;
      content?: string;
    };
    const title = String(body.title || 'Uploaded Study Document').slice(0, 180);
    const content = String(body.content || '').trim();

    if (content.length < 40) {
      res.status(400).json({ error: 'Please provide at least 40 characters of study content to summarize.' });
      return;
    }

    const clipped = content.slice(0, 14000);
    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!geminiKey && !openaiKey) {
      res.status(200).json({
        mode: 'demo-required',
        provider: 'unconfigured',
        message: 'Server AI API key not set. Client will run labeled Demo Mode summarizer.',
      });
      return;
    }

    const prompt = `Summarize the following university study material titled "${title}". Return STRICT JSON matching this shape:
{
  "executiveSummary": "2-3 sentence overview",
  "keyConcepts": ["concept 1", "concept 2", ...],
  "bulletPoints": ["point 1", "point 2", ...],
  "practiceQuestions": ["question 1", "question 2", "question 3"],
  "examTip": "concise exam preparation advice"
}

Study Material:
${clipped}`;

    if (geminiKey) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.25 },
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          res.status(200).json({ mode: 'live', provider: 'gemini', summary: parsed });
          return;
        }
      }
    }

    if (openaiKey) {
      const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.25,
        }),
      });

      if (openaiRes.ok) {
        const data = await openaiRes.json();
        const raw = data?.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw);
          res.status(200).json({ mode: 'live', provider: 'openai', summary: parsed });
          return;
        }
      }
    }

    res.status(502).json({ mode: 'demo-required', error: 'AI summary generation failed.' });
  } catch (err) {
    res.status(500).json({
      mode: 'demo-required',
      error: err instanceof Error ? err.message : 'Unexpected summarizer error',
    });
  }
}
