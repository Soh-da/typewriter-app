# The Illustrated Typewriter

A poetic typewriter app where every sentence conjures a real AI-generated illustration.
Type a scene, pick a style, hit **✦ ILLUSTRATE** — watch it come alive.

## Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Pollinations.ai** (free Flux image generation, no API key needed)
- Image generation proxied through `/api/generate` to avoid CORS issues

---

## Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel (recommended, takes 2 minutes)

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Hit Deploy — no environment variables needed

That's it. Vercel auto-detects Next.js and deploys.

---

## Swap Image Provider (Optional)

The `/app/api/generate/route.ts` handles all image generation.
To swap Pollinations for Replicate or Together AI:

### Replicate (Flux Schnell — faster, $0.003/image)
```bash
npm install replicate
```
```ts
// In route.ts, replace the fetch block with:
import Replicate from 'replicate'
const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN })
const output = await replicate.run("black-forest-labs/flux-schnell", {
  input: { prompt: fullPrompt, num_outputs: 1 }
})
// output[0] is a ReadableStream — pipe it to NextResponse
```
Add `REPLICATE_API_TOKEN=r8_...` to `.env.local`

### Together AI (Flux Dev — higher quality, ~$0.01/image)
```bash
npm install together-ai
```
```ts
import Together from 'together-ai'
const together = new Together({ apiKey: process.env.TOGETHER_API_KEY })
const res = await together.images.create({
  model: 'black-forest-labs/FLUX.1-dev',
  prompt: fullPrompt,
  width: 640, height: 480,
})
// res.data[0].url contains the image URL
```
Add `TOGETHER_API_KEY=...` to `.env.local`

---

## Features

- 6 illustration styles: Sketch, Linocut, Watercolor, Risograph, Oil Paint, Gouache
- Physical keyboard support (just start typing)
- Download button for each generated illustration
- Server-side image proxy — no CORS issues
- Edge runtime API route for fast cold starts
- Illustrated typewriter UI with roller, knobs, paper holes, return arm

## Project Structure

```
typewriter-app/
├── app/
│   ├── api/generate/route.ts   ← image generation proxy
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── Typewriter.tsx          ← main UI component
├── next.config.js
├── tailwind.config.js
└── package.json
```
