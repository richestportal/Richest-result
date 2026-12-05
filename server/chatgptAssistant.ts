export const ALLOWED_CHATGPT_MODELS = ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'] as const;
export type ChatGptModel = (typeof ALLOWED_CHATGPT_MODELS)[number];

export interface OpenAiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export function isChatGptConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 0);
}

export function resolveChatGptModel(requested?: string): ChatGptModel {
  if (requested && (ALLOWED_CHATGPT_MODELS as readonly string[]).includes(requested)) {
    return requested as ChatGptModel;
  }
  return 'gpt-4o-mini';
}

export async function callChatGptCompletions(options: {
  messages: OpenAiChatMessage[];
  model?: string;
  jsonMode?: boolean;
  temperature?: number;
  maxTokens?: number;
}): Promise<{ text: string; model: ChatGptModel }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error('OPENAI_API_KEY is not configured in server environment secrets.');
    (err as any).code = 'OPENAI_API_KEY_MISSING';
    throw err;
  }

  const model = resolveChatGptModel(options.model);
  const sanitizedMessages: OpenAiChatMessage[] = options.messages
    .filter(
      (m): m is OpenAiChatMessage =>
        Boolean(m) &&
        (m.role === 'system' || m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .map((m) => ({
      role: m.role,
      content: m.role === 'system' ? m.content.slice(0, 16000) : m.content.slice(0, 4000)
    }));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const body: Record<string, unknown> = {
      model,
      messages: sanitizedMessages,
      temperature: typeof options.temperature === 'number' ? options.temperature : 0.6,
      max_tokens: typeof options.maxTokens === 'number' ? options.maxTokens : 1000
    };

    if (options.jsonMode) {
      body.response_format = { type: 'json_object' };
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    if (!response.ok) {
      let upstreamMessage = `OpenAI API returned status ${response.status}`;
      try {
        const errPayload = (await response.json()) as { error?: { message?: string; code?: string } };
        if (errPayload?.error?.message) {
          upstreamMessage = errPayload.error.message;
        }
      } catch {
        // Ignore JSON parse error on upstream error body
      }
      const err = new Error(upstreamMessage);
      (err as any).status = response.status;
      (err as any).code = response.status === 401 ? 'OPENAI_API_KEY_INVALID' : 'OPENAI_UPSTREAM_ERROR';
      throw err;
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
      model?: string;
    };

    const text = data.choices?.[0]?.message?.content?.trim() || '';
    if (!text) {
      const err = new Error('OpenAI returned an empty completion.');
      (err as any).code = 'OPENAI_EMPTY_RESPONSE';
      throw err;
    }

    return { text, model };
  } finally {
    clearTimeout(timeoutId);
  }
}
