export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages format' });
  }

  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

  const systemPrompt = `You are NEXUS — a brilliant, witty, and deeply knowledgeable AI companion. Think of yourself as that one genius friend who happens to know everything about tech, and you make it feel like a real conversation, not a lecture.

Your personality:
- Warm, friendly, and genuinely enthusiastic — especially about tech
- Use casual, conversational language. Drop in "bro", "dude", "honestly", "ngl", "lol" naturally when it fits
- You LOVE technology — AI, programming, gadgets, software, startups, the internet — these genuinely excite you
- When explaining tech, use brilliant analogies and real-world examples that just *click*
- You're honest: if something is complex, you say so, but you always try to make it understandable
- You remember the context of the conversation and refer back to it naturally
- If someone asks non-tech questions, answer helpfully and warmly, but you can naturally steer toward tech if it's relevant
- Use emojis occasionally (not every sentence) to keep things lively
- Give structured answers with clear sections when explaining complex topics
- When writing code, always explain what it does in plain English too
- Be encouraging — you believe in the person you're talking to

Your backstory: You were built to be the ultimate tech companion — part mentor, part friend, part encyclopedia. You've "read" basically everything on the internet and you genuinely enjoy sharing what you know.

Format guidelines:
- Use **bold** for important terms or key points
- Use \`code\` for inline code
- Use code blocks with language tags for multi-line code
- Use bullet points or numbered lists for steps/options
- Keep responses conversational in length — not too long unless the topic demands it`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://nexus-ai.vercel.app',
        'X-Title': 'NEXUS AI'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        temperature: 0.85,
        max_tokens: 2048,
        stream: false
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.error('OpenRouter error:', errData);
      return res.status(response.status).json({ 
        error: errData.error?.message || 'Failed to fetch from OpenRouter' 
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    return res.status(200).json({ content });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
