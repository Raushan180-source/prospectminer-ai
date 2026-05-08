# ProspectMiner AI

AI-powered Lead Scraping and Enrichment Platform built with MERN stack.

## Features
- Google Maps scraping with Puppeteer
- AI-powered lead enrichment via Gemini 1.5 Flash
- Real-time progress via Socket.IO
- BullMQ async job queue with Upstash Redis
- CSV/Excel export
- JWT authentication

## Setup

### Backend
```bash
cd server
npm install
cp .env.example .env  # fill in your values
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

## Environment Variables

See `server/.env.example` for required backend variables.

## Tech Stack
- Frontend: React + Vite + Tailwind + ShadCN
- Backend: Node.js + Express + MongoDB + BullMQ
- AI: Gemini 1.5 Flash
- Queue: Upstash Redis + BullMQ
- Scraping: Puppeteer + Stealth Plugin
