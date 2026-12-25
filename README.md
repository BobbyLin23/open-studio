# OpenStudio

OpenStudio is a Nuxt 4 video creation studio. The Create video workspace generates clips with **MiniMax Hailuo 3** (`minimax/hailuo-3`) through **OpenRouter** using the Vercel AI SDK and `@openrouter/ai-sdk-provider`.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Video generation

1. Create an API key on [OpenRouter](https://openrouter.ai/settings/keys) and add it to `.env`:

```bash
OPENROUTER_API_KEY=your_key
```

The route uses `https://openrouter.ai` by default. Set `OPENROUTER_API_ORIGIN` in `.env` if you use an EU or US OpenRouter origin.

`POST /api/generate-video` validates the prompt, aspect ratio (`16:9`, `9:16`, `1:1`), duration (`5`–`15` seconds; the composer offers 5, 8, and 12), and audio toggle, then submits a **MiniMax Hailuo 3** (`minimax/hailuo-3`) job to OpenRouter at **2K** and immediately returns its job ID. The browser polls `GET /api/generate-video/:jobId` until the job completes, then downloads the finished MP4 from `GET /api/video/:jobId`.

Generating a video takes several minutes, so the app keeps each HTTP request short instead of holding one request open for the whole render. This avoids proxy or browser timeouts on platforms such as Railway. Hailuo 3 costs about **$0.13/second** of generated video, so a 5-second test is roughly $0.65. OpenRouter holds the estimated cost against your in-flight budget when the job starts.

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
