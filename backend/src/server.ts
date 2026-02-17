import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import fastifyStatic from '@fastify/static';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { modelsRoutes } from './routes/models.js';
import { chatRoutes } from './routes/chat.js';

const app = Fastify({ logger: true });
await app.register(cors, { origin: true, credentials: true });
await app.register(cookie, { secret: process.env.SESSION_SECRET || 'dev-secret' });

await app.register(modelsRoutes);
await app.register(chatRoutes);

app.get('/api/health', async () => ({ ok: true }));

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '../../../public');

if (existsSync(publicDir)) {
  await app.register(fastifyStatic, {
    root: publicDir,
    prefix: '/'
  });

  app.get('/*', async (_req, reply) => {
    return reply.sendFile('index.html');
  });
}

const port = Number(process.env.PORT || 8788);
await app.listen({ host: '0.0.0.0', port });
