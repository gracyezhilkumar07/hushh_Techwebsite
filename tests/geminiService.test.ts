import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateText, generateChatResponse, callGemini } from "../src/services/geminiService";

describe("geminiService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock global fetch
    global.fetch = vi.fn();
  });

  it("generateText calls the proxy with correct payload", async () => {
    const mockResponse = {
      candidates: [
        {
          content: {
            parts: [{ text: "Hello from proxy" }],
            role: "model"
          },
          finishReason: "STOP"
        }
      ]
    };

    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await generateText("Hello AI", "gemini-2.0-flash-lite", "You are a helpful assistant");

    expect(global.fetch).toHaveBeenCalledWith("/api/gemini-proxy", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({
        model: "gemini-2.0-flash-lite",
        payload: {
          contents: [{ role: "user", parts: [{ text: "Hello AI" }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
          systemInstruction: { parts: [{ text: "You are a helpful assistant" }] }
        }
      })
    }));

    expect(result).toBe("Hello from proxy");
  });

  it("generateChatResponse correctly maps messages to candidates", async () => {
    const mockResponse = {
      candidates: [
        {
          content: {
            parts: [{ text: "I am doing well" }],
            role: "model"
          }
        }
      ]
    };

    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    });

    const messages = [
      { role: "user", content: "Hi" },
      { role: "assistant", content: "Hello" },
      { role: "user", content: "How are you?" }
    ];

    const result = await generateChatResponse(messages);

    expect(global.fetch).toHaveBeenCalledWith("/api/gemini-proxy", expect.objectContaining({
      body: expect.stringContaining('"role":"model","parts":[{"text":"Hello"}]')
    }));

    expect(result).toBe("I am doing well");
  });

  it("callGemini throws error on non-ok response", async () => {
    (global.fetch as any).mockResolvedValue({
      ok: false,
      json: async () => ({ message: "API Key Expired" }),
    });

    await expect(callGemini({
      model: "gemini-pro",
      payload: { contents: [{ parts: [{ text: "hi" }] }] }
    })).rejects.toThrow("API Key Expired");
  });
});
