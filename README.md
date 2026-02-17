# KMN Chat Fullstack (TypeScript)

Production-ready starter for OpenRouter chatbot.

## Stack
- Backend: Fastify + TypeScript + Prisma + PostgreSQL
- Frontend: React + TypeScript + Vite (newspaper-style UI)
- Realtime: SSE streaming

## Env (backend)
- `OPENROUTER_API_KEY`
- `DATABASE_URL`
- `SESSION_SECRET`
- `PORT` (optional, default 8788)

## Quick Start
```bash
cd backend
npm i
npx prisma migrate dev --name init
npm run dev

cd ../frontend
npm i
npm run dev
```
