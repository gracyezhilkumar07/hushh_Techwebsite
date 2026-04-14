// src/services/geminiService.ts
// All Gemini API calls must go through this service
// This calls our server-side proxy — NEVER calls Gemini directly

const PROXY_ENDPOINT = '/api/gemini-proxy';

interface GeminiPayload {
  contents: Array<{
    role?: string;
    parts: Array<{ text: string }>;
  }>;
  generationConfig?: {
    temperature?: number;
    topK?: number;
    topP?: number;
    maxOutputTokens?: number;
  };
  systemInstruction?: {
    parts: Array<{ text: string }>;
  };
}

interface GeminiProxyRequest {
  model: string;
  endpoint?: string;
  payload: GeminiPayload;
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>;
      role: string;
    };
    finishReason: string;
  }>;
  usageMetadata?: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
}

export async function callGemini(
  request: GeminiProxyRequest
): Promise<GeminiResponse> {
  const response = await fetch(PROXY_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Gemini proxy request failed');
  }

  return response.json();
}

// Convenience function for simple text generation
export async function generateText(
  prompt: string,
  model: string = 'gemini-2.0-flash-lite',
  systemInstruction?: string
): Promise<string> {
  const payload: GeminiPayload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const result = await callGemini({ model, payload });

  return result.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// Convenience function for chat conversations
export async function generateChatResponse(
  messages: Array<{ role: string; content: string }>,
  model: string = 'gemini-2.0-flash-lite',
  systemInstruction?: string
): Promise<string> {
  const payload: GeminiPayload = {
    contents: messages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const result = await callGemini({ model, payload });

  return result.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
