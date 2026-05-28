import { Agent, OpenAIProvider, Runner, tool } from "@openai/agents";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const requestSchema = z.object({
  prompt: z.string().trim().min(1).max(4000),
});

const diagnosticsTool = tool({
  name: "get_test_project_diagnostics",
  description: "Return the current test project model and deployment configuration.",
  parameters: z.object({}),
  async execute() {
    return {
      framework: "Next.js",
      host: "Vercel",
      sdk: "@openai/agents",
      provider: "OpenRouter via an OpenAI-compatible Chat Completions endpoint",
      model: process.env.OPENROUTER_MODEL ?? "deepseek/deepseek-v4-flash",
    };
  },
});

function getOpenRouterProvider() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENROUTER_API_KEY. Add it to .env.local locally and to Vercel env vars before deploying.");
  }

  return new OpenAIProvider({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
    useResponses: false,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = requestSchema.parse(await request.json());
    const model = process.env.OPENROUTER_MODEL ?? "deepseek/deepseek-v4-flash";
    const provider = getOpenRouterProvider();
    const runner = new Runner({
      modelProvider: provider,
      modelSettings: {
        temperature: 0.4,
        providerData: {
          headers: {
            "HTTP-Referer": process.env.OPENROUTER_SITE_URL ?? "http://localhost:3000",
            "X-Title": process.env.OPENROUTER_APP_NAME ?? "Agents SDK Test",
          },
        },
      },
    });

    const agent = new Agent({
      name: "Vercel Test Agent",
      model,
      instructions:
        "You are a concise test agent for a Vercel-hosted Agents SDK demo. Use the diagnostics tool when the user asks about this project or deployment setup.",
      tools: [diagnosticsTool],
    });

    const result = await runner.run(agent, body.prompt, { maxTurns: 4 });
    await provider.close();

    return NextResponse.json({
      answer: result.finalOutput,
      model,
    });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Unknown agent error.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
