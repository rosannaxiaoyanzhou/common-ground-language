// A small Cloudflare Worker that keeps the API keys off the public page.
//   POST /poem    → Anthropic (writes the poem)
//   POST /speech  → ElevenLabs text-to-speech with timestamps (reads it aloud)
// Deploy it, add the keys as secrets:
//   wrangler secret put ANTHROPIC_API_KEY
//   wrangler secret put ELEVENLABS_API_KEY
// then paste the worker's address into the poem page's Settings → Proxy address.
const ALLOWED_ORIGIN = "https://rosannaxiaoyanzhou.github.io";

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("POST only", { status: 405, headers: cors });
    const path = new URL(request.url).pathname;
    const body = await request.json();
    let res;

    if (path.endsWith("/poem")) {
      const { model, system, messages } = body;
      if (!Array.isArray(messages) || messages.length > 8) return new Response("bad request", { status: 400, headers: cors });
      res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model, system, messages, max_tokens: 1500 }),
      });
    } else if (path.endsWith("/speech")) {
      const { voice_id, text, model_id, voice_settings } = body;
      if (!voice_id || !text || text.length > 2000) return new Response("bad request", { status: 400, headers: cors });
      res = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice_id)}/with-timestamps?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "xi-api-key": env.ELEVENLABS_API_KEY },
          body: JSON.stringify({ text, model_id, voice_settings }),
        },
      );
    } else {
      return new Response("not found", { status: 404, headers: cors });
    }
    return new Response(res.body, { status: res.status, headers: { ...cors, "Content-Type": "application/json" } });
  },
};
