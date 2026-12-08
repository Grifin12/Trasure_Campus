import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface SupabaseStatus {
  configured: boolean;
  urlHost: string | null;
}

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey: string | null = null;

function readEnvConfig(): { url: string; anonKey: string } {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
  return { url, anonKey };
}

function parseUrlHost(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.host || null;
    }
    return null;
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = readEnvConfig();
  if (!url || !anonKey) return false;
  return parseUrlHost(url) !== null;
}

export function getSupabaseStatus(): SupabaseStatus {
  const { url, anonKey } = readEnvConfig();
  const urlHost = parseUrlHost(url);
  const configured = Boolean(urlHost && anonKey);
  return {
    configured,
    urlHost: configured ? urlHost : null,
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const { url, anonKey } = readEnvConfig();
  const nextKey = `${url}::${anonKey}`;

  if (cachedClient && cachedConfigKey === nextKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    cachedConfigKey = nextKey;
    return cachedClient;
  } catch {
    cachedClient = null;
    cachedConfigKey = null;
    return null;
  }
}
