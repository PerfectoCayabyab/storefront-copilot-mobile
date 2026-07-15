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
      (payload as { error?: string }).error ?? `Request failed (${res.status}).`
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
      (payload as { error?: string }).error ?? `Assistant error (${res.status}).`
    );
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    onChunk(decoder.decode(value, { stream: true }));
  }
}
