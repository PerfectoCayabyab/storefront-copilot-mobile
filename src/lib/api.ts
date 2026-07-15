import { fetch as expoFetch } from "expo/fetch";
import { supabase } from "./supabase";
import type { ChatMessage } from "./types";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "https://storefront-copilot.vercel.app";

async function bearer(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error("Not signed in.");
  }
  return `Bearer ${token}`;
}

/**
 * Turn a server/provider error into a short, human message. Upstream (Gemini)
 * errors arrive as deeply nested JSON blobs; never surface those to a merchant.
 */
function friendlyError(raw: string | undefined, status: number): string {
  const text = raw ?? "";
  if (/RESOURCE_EXHAUSTED|quota|rate.?limit|\b429\b/i.test(text) || status === 429) {
    return "The assistant is temporarily rate-limited. Please try again in a moment.";
  }
  // A clean, short message from our own API — pass it through.
  if (text && text.length < 140 && !text.trimStart().startsWith("{")) {
    return text;
  }
  return `Something went wrong (${status}). Please try again.`;
}

/**
 * JSON request against the Storefront Copilot API using bearer auth
 * (see storefront-copilot src/lib/supabase/server.ts).
 */
export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await expoFetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: await bearer(),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      friendlyError((payload as { error?: string }).error, res.status)
    );
  }
  return payload as T;
}

/**
 * Stream the RAG assistant reply. The endpoint returns raw text chunks
 * (not SSE); onChunk receives each decoded piece as it arrives.
 */
export async function streamChat(
  storeId: string,
  message: string,
  history: ChatMessage[],
  onChunk: (text: string) => void
): Promise<void> {
  const res = await expoFetch(`${API_URL}/api/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: await bearer(),
    },
    body: JSON.stringify({ storeId, message, history: history.slice(-10) }),
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(
      friendlyError((payload as { error?: string }).error, res.status)
    );
  }

  // The endpoint may send a 200 before generation starts, so if the model
  // errors mid-stream the error can arrive in the body rather than the
  // status. Detect an error-shaped first chunk and surface a clean message.
  const guardFirstChunk = (text: string): string => {
    const trimmed = text.trimStart();
    if (trimmed.startsWith("{") && trimmed.includes('"error"')) {
      throw new Error(friendlyError(trimmed, res.status));
    }
    return text;
  };

  // Native (expo/fetch) exposes a readable stream for token-by-token
  // rendering. Some environments (notably react-native-web) don't surface
  // res.body, so fall back to reading the whole response at once.
  const reader = res.body?.getReader?.();
  if (!reader) {
    onChunk(guardFirstChunk(await res.text()));
    return;
  }

  const decoder = new TextDecoder();
  let first = true;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    const chunk = decoder.decode(value, { stream: true });
    onChunk(first ? guardFirstChunk(chunk) : chunk);
    first = false;
  }
}
