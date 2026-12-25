// Supabase Edge Function: Secure AI Study Assistant Proxy
// Deploy via: supabase functions deploy ai-tutor
// Set secret server-side ONLY (NEVER in frontend VITE_* vars):
//   supabase secrets set GEMINI_API_KEY=your_gemini_key
//
// Frontend invokes this endpoint with the public anon key via supabase.functions.invoke('ai-tutor').

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: 'GEMINI_API_KEY is not configured in Supabase Edge Function secrets.',
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { prompt, mode, context } = await req.json();
    const systemPrompt = [
      'You are BANKPREP AI Tutor, an expert Indian Banking Exam educator (IBPS PO, Clerk, RRB PO/Clerk, SBI PO/Clerk).',
      'Explain clearly in simple English with helpful Hinglish tips when appropriate.',
      'Be accurate and concise. Never invent fake official PYQ exam dates or fake URLs.',
      `Current mode: ${mode || 'explain'}.`,
      context ? `Student weak areas / context: ${JSON.stringify(context)}` : '',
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
              parts: [{ text: `${systemPrompt}\n\nStudent Question:\n${prompt}` }],
            },
          ],
        }),
      }
    );

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ??
      'Sorry, I could not generate a response right now. Please try again.';

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
