# OpenAI Agents SDK Test

A tiny Vercel-ready Next.js app that runs an OpenAI Agents SDK agent through OpenRouter using DeepSeek V4 Flash.

## Local setup

This project expects Node.js 22 or later, matching the current `openai/openai-agents-js` runtime requirement.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from the example:

   ```bash
   cp .env.example .env.local
   ```

3. Set your OpenRouter key:

   ```bash
   OPENROUTER_API_KEY=sk-or-v1-your-key-here
   ```

4. Run the app:

   ```bash
   npm run dev
   ```

Open http://localhost:3000 and run a prompt.

## Environment variables

| Name | Required | Default |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Yes | none |
| `OPENROUTER_MODEL` | No | `deepseek/deepseek-v4-flash` |
| `OPENROUTER_SITE_URL` | No | `http://localhost:3000` |
| `OPENROUTER_APP_NAME` | No | `Agents SDK Test` |

Use `deepseek/deepseek-v4-flash:free` for the free OpenRouter variant if your account has access and you want the free route.

## Vercel deploy

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Add the environment variables above in Vercel Project Settings.
4. Deploy.

The API key stays server-side in `app/api/agent/route.ts`; the browser only calls `/api/agent`.
