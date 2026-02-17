import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';

const Body = z.object({
  conversationId: z.string().min(1),
  model: z.string().min(1),
  prompt: z.string().min(1).max(8000)
});

export async function chatRoutes(app: FastifyInstance) {
  app.post('/api/chat', async (req, reply) => {
    const parsed = Body.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'INVALID_BODY', details: parsed.error.flatten() });

    const { conversationId, model, prompt } = parsed.data;
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return reply.code(500).send({ error: 'OPENROUTER_API_KEY missing' });

    await prisma.message.create({ data: { conversationId, role: 'user', content: prompt } });

    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'text/event-stream'
      },
      body: JSON.stringify({
        model,
        stream: true,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!upstream.ok || !upstream.body) {
      return reply.code(502).send({ error: 'UPSTREAM_ERROR' });
    }

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive'
    });

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let assistant = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      reply.raw.write(chunk);
      assistant += chunk;
    }

    await prisma.message.create({ data: { conversationId, role: 'assistant', content: assistant } });
    reply.raw.end();
  });
}
