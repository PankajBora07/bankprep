// Supabase Edge Function: Secure AI Study Assistant Proxy
// Deploy via: supabase functions deploy ai-tutor
// Configure secrets server-side ONLY (NEVER in frontend VITE_* vars):
//   supabase secrets set GEMINI_API_KEY=your_gemini_key
//   supabase secrets set ALLOWED_ORIGINS=https://your-domain.com,http://localhost:5173
//
// Security guarantees:
// - Strict allowed-origin CORS (no wildcard '*')
// - Verifies Supabase Auth JWT before calling Gemini API
// - Per-user sliding-window rate limiting
// - Validates mode allowlist, prompt length, and request shape
// - Never exposes API keys or internal stack traces

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

const ALLOWED_MODES = new Set(['explain', 'puzzle', 'grammar', 'generate', 'weak']);
const MAX_PROMPT_LENGTH = 2000;
const MAX_CONTEXT_LENGTH = 800;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;

// In-memory per-instance sliding window (pair with Upstash/Postgres for multi-region scale)
const userBuckets = new Map<string, number[]>();

function getAllowedOrigins(): string[] {
  const raw = Deno.env.get('ALLOWED_ORIGINS') ?? 'http://localhost:5173,http://127.0.0.1:5173';
  return raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function buildCorsHeaders(origin: string | null): Record<string, string> {
  const allowed = getAllowedOrigins();
  const normalized = (origin ?? '').trim().replace(/\/+$/, '');
  const matchedOrigin = allowed.includes(normalized) ? normalized : allowed[0] ?? '';
  return {
    'Access-Control-Allow-Origin': matchedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return true; // allow server-to-server / curl without Origin header
  const normalized = origin.trim().replace(/\/+$/, '');
  return getAllowedOrigins().includes(normalized);
}

function checkRateLimit(userId: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const timestamps = (userBuckets.get(userId) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    userBuckets.set(userId, timestamps);
    return { allowed: false, retryAfterSeconds };
  }
  timestamps.push(now);
  userBuckets.set(userId, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

function jsonResponse(body: Record<string, unknown>, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...headers,
      'Content-Type': 'application/json',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

serve(async (req) => {
  const origin = req.headers.get('origin');
  const corsHeaders = buildCorsHeaders(origin);

  if (req.method === 'OPTIONS') {
    if (!isOriginAllowed(origin)) {
      return jsonResponse({ error: 'Origin not allowed.' }, 403, corsHeaders);
    }
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (!isOriginAllowed(origin)) {
    return jsonResponse({ error: 'Origin not allowed.' }, 403, corsHeaders);
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405, corsHeaders);
  }

  try {
    // 1. Verify Authentication JWT (server-side via Supabase Auth)
    const authHeader = req.headers.get('authorization') ?? '';
    if (!authHeader.toLowerCase().startsWith('bearer ')) {
      return jsonResponse({ error: 'Authentication required. Missing Bearer token.' }, 401, corsHeaders);
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
      return jsonResponse({ error: 'Authentication required. Empty token.' }, 401, corsHeaders);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse({ error: 'Server auth configuration missing.' }, 503, corsHeaders);
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: authError } = await supabaseClient.auth.getUser(token);
    if (authError || !userData?.user) {
      return jsonResponse({ error: 'Invalid or expired authentication token.' }, 401, corsHeaders);
    }

    // 2. Per-user Rate Limiting
    const limit = checkRateLimit(userData.user.id);
    if (!limit.allowed) {
      return jsonResponse(
        { error: `Rate limit exceeded. Try again in ${limit.retryAfterSeconds}s.` },
        429,
        { ...corsHeaders, 'Retry-After': String(limit.retryAfterSeconds) }
      );
    }

    // 3. Validate Request Body
    let payload: unknown;
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
    }

    if (!payload || typeof payload !== 'object') {
      return jsonResponse({ error: 'Request body must be a JSON object.' }, 400, corsHeaders);
    }

    const { prompt, mode, context } = payload as {
      prompt?: unknown;
      mode?: unknown;
      context?: unknown;
    };

    if (typeof prompt !== 'string' || prompt.trim().length === 0) {
      return jsonResponse({ error: 'Prompt must be a non-empty string.' }, 400, corsHeaders);
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return jsonResponse(
        { error: `Prompt exceeds maximum length of ${MAX_PROMPT_LENGTH} characters.` },
        400,
        corsHeaders
      );
    }

    const safeMode = typeof mode === 'string' && ALLOWED_MODES.has(mode) ? mode : 'explain';
    const safeContext =
      context && typeof context === 'object'
        ? JSON.stringify(context).slice(0, MAX_CONTEXT_LENGTH)
        : '';

    // 4. Verify server-side AI API key (never exposed to browser)
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return jsonResponse(
        { error: 'AI service is not configured on the server yet.' },
        503,
        corsHeaders
      );
    }

    const systemPrompt = [
      'You are BANKPREP by Pankaj Bora AI Tutor, an expert Indian Banking Exam educator (IBPS PO, Clerk, RRB PO/Clerk, SBI PO/Clerk).',
      'Explain clearly in simple English with helpful Hinglish tips when appropriate.',
      'Be accurate and concise. Never invent fake official PYQ exam dates or fake URLs.',
      `Current mode: ${safeMode}.`,
      safeContext ? `Student context (read-only): ${safeContext}` : '',
    ].join('\n');

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nStudent Question:\n${prompt.trim()}` }],
            },
          ],
          generationConfig: {
            maxOutputTokens: 1024,
            temperature: 0.4,
          },
        }),
      }
    );

    if (!res.ok) {
      return jsonResponse({ error: 'Upstream AI provider returned an error.' }, 502, corsHeaders);
    }

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ??
      'Sorry, I could not generate a response right now. Please try again.';

    return jsonResponse({ reply, mode: safeMode }, 200, corsHeaders);
  } catch {
    return jsonResponse({ error: 'Unexpected server error while processing request.' }, 500, corsHeaders);
  }
});
