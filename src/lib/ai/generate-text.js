import "server-only";
import OpenAI from "openai";

const LOCAL_OLLAMA_URL = "http://127.0.0.1:11434";
const OLLAMA_MODEL = "llama3.2:3b";

function getOllamaUrl() {
  const configuredUrl =
    process.env.OLLAMA_API_URL ||
    (process.env.NODE_ENV === "production" ? "" : LOCAL_OLLAMA_URL);

  if (!configuredUrl) {
    return null;
  }

  const url = new URL(configuredUrl);
  const isLoopback = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(
    url.hostname.toLowerCase()
  );

  if (url.username || url.password || url.search || url.hash) {
    throw new Error("OLLAMA_API_URL must not contain credentials, query parameters, or a fragment.");
  }

  if (process.env.NODE_ENV === "production" && (isLoopback || url.protocol !== "https:")) {
    console.warn("Ignoring non-public or non-HTTPS Ollama URL in production.");
    return null;
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("OLLAMA_API_URL must use HTTP or HTTPS.");
  }

  return url.toString().replace(/\/$/, "");
}

async function requestOllama(url, messages, temperature, maxTokens, timeoutMs) {
  const apiKey = process.env.OLLAMA_API_KEY || "";
  let lastError;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${url}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          stream: false,
          keep_alive: "30m",
          options: { temperature, num_predict: maxTokens },
          messages,
        }),
      });

      if (!response.ok) {
        console.error("Ollama returned an unsuccessful status:", response.status);
        throw new Error("Ollama request failed.");
      }

      const result = await response.json();
      const text = result.message?.content;
      if (typeof text !== "string" || !text.trim()) {
        throw new Error("Ollama returned an empty answer.");
      }

      return text.trim();
    } catch (error) {
      lastError = error;
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 750));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError || new Error("Ollama request failed.");
}

export async function generateText({
  messages,
  temperature = 0.1,
  maxTokens = 450,
  timeoutMs = 120000,
}) {
  let ollamaUrl = null;
  let ollamaError = null;

  try {
    ollamaUrl = getOllamaUrl();
  } catch (error) {
    ollamaError = error;
    console.error("Ollama configuration is invalid:", error.message);
  }

  if (ollamaUrl) {
    try {
      const text = await requestOllama(
        ollamaUrl,
        messages,
        temperature,
        maxTokens,
        timeoutMs
      );
      return { text, provider: "Ollama" };
    } catch (error) {
      ollamaError = error;
      console.error("Configured Ollama service is unavailable:", error.message);
    }
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    try {
      const client = new OpenAI({ apiKey, timeout: timeoutMs, maxRetries: 1 });
      const result = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        messages,
        temperature,
        max_completion_tokens: maxTokens,
      });
      const text = result.choices[0]?.message?.content;

      if (typeof text !== "string" || !text.trim()) {
        throw new Error("OpenAI returned an empty answer.");
      }

      return { text: text.trim(), provider: "OpenAI" };
    } catch (error) {
      console.error("OpenAI request failed:", error.status || error.name);
      throw new Error("The hosted AI provider could not generate an answer. Check its server configuration.");
    }
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "No hosted AI provider is configured. Set OPENAI_API_KEY in Vercel, or configure OLLAMA_API_URL as a reachable HTTPS endpoint. Do not use localhost in production."
    );
  }

  if (ollamaError) {
    throw new Error(
      "Could not connect to Ollama. Start Ollama locally or configure a hosted AI provider."
    );
  }

  throw new Error("No AI provider is configured.");
}
