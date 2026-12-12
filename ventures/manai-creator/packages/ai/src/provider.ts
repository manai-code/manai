import { loadEnv } from "@manai/config";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type CompletionResult = {
  text: string;
  model: string;
  usage?: { promptTokens?: number; completionTokens?: number; totalTokens?: number };
};

export interface AiProvider {
  complete(messages: ChatMessage[], options?: { json?: boolean }): Promise<CompletionResult>;
}

export class OpenAiCompatibleProvider implements AiProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    private readonly model: string,
  ) {}

  async complete(
    messages: ChatMessage[],
    options?: { json?: boolean },
  ): Promise<CompletionResult> {
    if (!this.apiKey) {
      throw new Error("AI_API_KEY is not configured");
    }

    const response = await fetch(`${this.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.2,
        ...(options?.json ? { response_format: { type: "json_object" } } : {}),
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`AI provider error ${response.status}: ${body}`);
    }

    const data = (await response.json()) as {
      model?: string;
      choices?: Array<{ message?: { content?: string } }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
    };

    const text = data.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error("AI provider returned an empty completion");
    }

    return {
      text,
      model: data.model ?? this.model,
      usage: {
        promptTokens: data.usage?.prompt_tokens,
        completionTokens: data.usage?.completion_tokens,
        totalTokens: data.usage?.total_tokens,
      },
    };
  }
}

export function createAiProvider(): AiProvider {
  const env = loadEnv();
  return new OpenAiCompatibleProvider(env.AI_API_KEY, env.AI_BASE_URL, env.AI_MODEL);
}
