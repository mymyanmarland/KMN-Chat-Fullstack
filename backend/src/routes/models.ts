import type { FastifyInstance } from 'fastify';
import { listModels } from '../lib/openrouter.js';

let cache: { at: number; models: Array<{ id: string; name: string }> } | null = null;

export async function modelsRoutes(app: FastifyInstance) {
  app.get('/api/models', async (_req, reply) => {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return reply.code(500).send({ error: 'OPENROUTER_API_KEY missing' });

    const now = Date.now();
    if (cache && now - cache.at < 5 * 60_000) return { models: cache.models, cached: true };

    try {
      const models = await listModels(apiKey);
      cache = { at: now, models };
      return { models, cached: false };
    } catch {
      return {
        models: [
          { id: 'openai/gpt-4o-mini', name: 'GPT-4o mini' },
          { id: 'google/gemini-2.0-flash-001', name: 'Gemini 2.0 Flash' }
        ],
        fallback: true
      };
    }
  });
}
