import { getAuth } from '../../server/auth.js';

interface AiMentorRequest {
  mode?: 'coding' | 'mock-interview' | 'system-design';
  promptTitle?: string;
  userDraft?: string;
  studentQuestion?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  apiKey?: string;
}

function deterministicSocraticReply(body: AiMentorRequest): { reply: string; provider: string } {
  const draft = String(body.userDraft || '').trim();
  const q = String(body.studentQuestion || '').trim();
  const title = String(body.promptTitle || 'this challenge');
  const lower = `${draft}\n${q}`.toLowerCase();

  if (body.mode === 'system-design') {
    if (!lower.includes('qps') && !lower.includes('latency') && !lower.includes('storage')) {
      return {
        provider: 'socratic-heuristic',
        reply: `Before choosing components for ${title}, how many peak reads/writes per second do you expect, and what p99 latency budget are we targeting?`,
      };
    }
    if (!lower.includes('cache') && !lower.includes('redis')) {
      return {
        provider: 'socratic-heuristic',
        reply: `Your database will see heavy read amplification under spikes. If you place a Redis cache-aside layer in front, how would you handle stale data on updates or a cache stampede?`,
      };
    }
    if (!lower.includes('queue') && !lower.includes('kafka')) {
      return {
        provider: 'socratic-heuristic',
        reply: `If write traffic surges 5x during peak hours, what prevents your primary DB connection pool from exhausting unless bursts buffer asynchronously?`,
      };
    }
    return {
      provider: 'socratic-heuristic',
      reply: `Strong topology intuition! What single hotspot key or failure zone remains in your design, and how does monitoring detect it within 60 seconds?`,
    };
  }

  if (body.mode === 'mock-interview') {
    if (!/\d+|%|ms|x\b/i.test(draft)) {
      return {
        provider: 'socratic-heuristic',
        reply: `Your story has clear context, though as an interviewer I'm missing quantified proof. Roughly what metric moved before vs after your change (latency ms, error %, or throughput)?`,
      };
    }
    if (!lower.includes('alternative') && !lower.includes('trade-off') && !lower.includes('because')) {
      return {
        provider: 'socratic-heuristic',
        reply: `Nice metrics! Follow-up question: what simpler alternative did you evaluate first, and why did you reject it for this architecture?`,
      };
    }
    return {
      provider: 'socratic-heuristic',
      reply: `Crisp framing. Suppose traffic scales 10x tomorrow — which assumption in your solution breaks first, and what guardrail alert prevents silent regressions?`,
    };
  }

  // Coding mode
  if (draft.length < 25) {
    return {
      provider: 'socratic-heuristic',
      reply: `Let's start from first principles for ${title}: what is the simplest brute-force loop you can describe, and what repeated work is that brute-force doing?`,
    };
  }
  if ((lower.match(/for\s+|while\s+/g) ?? []).length >= 2 && !lower.includes('dict') && !lower.includes('set') && !lower.includes('map')) {
    return {
      provider: 'socratic-heuristic',
      reply: `Notice you have nested iteration. Could trading O(N) extra memory (a HashMap, Set, or Prefix lookup) reduce the inner scan to O(1)?`,
    };
  }
  if (!lower.includes('if not ') && !lower.includes('len(') && !lower.includes('length')) {
    return {
      provider: 'socratic-heuristic',
      reply: `Walk through two edge inputs on your draft right now: an empty input and a 1-element / negative-number boundary. Does every index stay in bounds?`,
    };
  }
  return {
    provider: 'socratic-heuristic',
    reply: `You're on the right track! Can you trace the exact loop invariant on a 4-element test case and state both Time and Space Big-O cleanly before hitting Submit?`,
  };
}

export async function POST(request: Request): Promise<Response> {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as AiMentorRequest;
    const systemPrompt =
      'You are a Socratic staff software engineering mentor at Tech Journal. Never write the full solution code outright. Ask 1 concise, targeted guiding question or 2-sentence nudge that helps the candidate discover the insight, edge case, or trade-off themselves.';
    const userPrompt = [
      `Mode: ${body.mode || 'coding'}`,
      `Topic: ${body.promptTitle || 'Problem'}`,
      body.userDraft ? `Candidate current work:\n${String(body.userDraft).slice(0, 1800)}` : '',
      body.studentQuestion ? `Candidate question: ${String(body.studentQuestion).slice(0, 600)}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    // Optional OpenAI-compatible key (user BYOK or server env)
    const openAiKey = (body.apiKey && body.apiKey.startsWith('sk-') ? body.apiKey : process.env.OPENAI_API_KEY) || '';
    if (openAiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.4,
          max_tokens: 180,
          messages: [
            { role: 'system', content: systemPrompt },
            ...(body.history ?? []).slice(-4),
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = json.choices?.[0]?.message?.content?.trim();
        if (text) return Response.json({ reply: text, provider: 'openai' });
      }
    }

    // Optional Gemini key (user BYOK or server env)
    const geminiKey = (body.apiKey && body.apiKey.startsWith('AIza') ? body.apiKey : process.env.GEMINI_API_KEY) || '';
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { maxOutputTokens: 180, temperature: 0.4 },
          }),
        },
      );
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return Response.json({ reply: text, provider: 'gemini' });
      }
    }

    // Built-in deterministic Socratic coaching fallback (always works zero-config)
    return Response.json(deterministicSocraticReply(body));
  } catch (error) {
    console.error('[api/learning/ai-mentor] POST error:', error);
    return Response.json({ error: 'Mentor service temporarily unavailable' }, { status: 500 });
  }
}
