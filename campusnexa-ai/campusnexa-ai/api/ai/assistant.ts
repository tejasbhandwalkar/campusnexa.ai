// Vercel Serverless Function — Server-Side AI Campus Assistant
// Uses GEMINI_API_KEY or OPENAI_API_KEY from server environment variables (never exposed to browser).

import type { ApiRequest, ApiResponse } from '../_lib/supabaseAdmin';

declare const process: { env: Record<string, string | undefined> };

interface IncomingMessage {
  role?: string;
  content?: string;
}

interface RequestBody {
  prompt?: string;
  history?: IncomingMessage[];
  campusContext?: {
    userRole?: string;
    department?: string;
    facilitiesSummary?: string;
    facultySummary?: string;
    eventsSummary?: string;
  };
}

const PRIVATE_QUERY_PATTERN =
  /\b(other student|another student|someone else['’]?s|friend['’]?s|all students['’]?|roll\s*no|reg\s*no|password|grades of|marks of|attendance of|grievance of)\b/i;

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}) as RequestBody;
    const prompt = String(body.prompt || '').trim();

    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    if (prompt.length > 2500) {
      res.status(400).json({ error: 'Prompt exceeds maximum allowed length of 2500 characters.' });
      return;
    }

    if (PRIVATE_QUERY_PATTERN.test(prompt)) {
      res.status(200).json({
        mode: 'live-guard',
        provider: 'campus360-privacy-guard',
        reply:
          'Privacy Protection Notice: CampusNexa.ai cannot access, disclose, or look up any other student’s personal details, marks, attendance, complaints, or confidential grievances. You can inspect only your own records inside your personal dashboard.',
      });
      return;
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!geminiKey && !openaiKey) {
      res.status(200).json({
        mode: 'demo-required',
        provider: 'unconfigured',
        message: 'Server AI API key is not configured. Use clearly labeled Demo AI Mode on client.',
      });
      return;
    }

    const systemPrompt = [
      'You are CampusNexa.ai, the official intelligent campus assistant for Dr. D. Y. Patil College of Engineering & Innovation (Varale, Talegaon, Pune).',
      'Be accurate, concise, structured with markdown bullet points when helpful, and student-friendly.',
      'STRICT PRIVACY RULE: Never fabricate or reveal private data of other students (marks, attendance, complaints, emails, grievances).',
      `User role context: ${body.campusContext?.userRole || 'guest'} | Department: ${body.campusContext?.department || 'General'}.`,
      body.campusContext?.facilitiesSummary ? `Campus Facilities Directory:\n${body.campusContext.facilitiesSummary}` : '',
      body.campusContext?.facultySummary ? `Faculty Directory Highlights:\n${body.campusContext.facultySummary}` : '',
      body.campusContext?.eventsSummary ? `Upcoming Campus Events:\n${body.campusContext.eventsSummary}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    if (geminiKey) {
      const historyContents = (body.history || []).slice(-6).map((item) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(item.content || '').slice(0, 1200) }],
      }));

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [...historyContents, { role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          res.status(200).json({ mode: 'live', provider: 'gemini', reply });
          return;
        }
      }
    }

    if (openaiKey) {
      const messages = [
        { role: 'system', content: systemPrompt },
        ...(body.history || []).slice(-6).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content || '').slice(0, 1200),
        })),
        { role: 'user', content: prompt },
      ];

      const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages,
          temperature: 0.4,
          max_tokens: 900,
        }),
      });

      if (openaiRes.ok) {
        const data = await openaiRes.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) {
          res.status(200).json({ mode: 'live', provider: 'openai', reply });
          return;
        }
      }
    }

    res.status(502).json({
      mode: 'demo-required',
      error: 'Upstream AI provider did not return a response.',
    });
  } catch (err) {
    res.status(500).json({
      mode: 'demo-required',
      error: err instanceof Error ? err.message : 'Unexpected AI server error',
    });
  }
}
