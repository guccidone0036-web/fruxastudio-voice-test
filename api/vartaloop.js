export default async function handler(req, res) {
  const key = process.env.VARTALOOP_API_KEY;
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") { res.setHeader("Allow", "GET, POST, OPTIONS"); return res.status(204).end(); }
  if (!key) return res.status(503).json({ error: "VARTALOOP_API_KEY is not configured in the test site's Vercel environment." });
  const base = "https://api.vartaloop.ai";
  try {
    if (req.method === "GET") {
      const action = String(req.query?.action || "voices");
      const path = action === "test" ? "/v1/balance" : "/v1/voices";
      const upstream = await fetch(base + path, { headers: { "x-api-key": key } });
      const raw = await upstream.text();
      if (!upstream.ok) return res.status(upstream.status).json({ error: raw.slice(0, 700) });
      return res.status(200).json(JSON.parse(raw));
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const text = String(body.text || "").trim();
    const voice = String(body.voice || "saanvi").trim().toLowerCase();
    const style = String(body.style || "").trim().toLowerCase();
    const speed = Number(body.speed || 1);
    if (!text) return res.status(400).json({ error: "Text is required." });
    if (text.length > 4000) return res.status(413).json({ error: "Each dialogue must be 4,000 characters or fewer." });
    const payload = { text, voice, format: "wav" };
    if (style && ["excited", "sad", "whisper"].includes(style)) payload.style = style;
    if (Number.isFinite(speed) && speed >= 0.5 && speed <= 2) payload.speed = speed;
    const upstream = await fetch(base + "/v1/tts", {
      method: "POST",
      headers: { "x-api-key": key, "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!upstream.ok) {
      const message = await upstream.text();
      return res.status(upstream.status).json({ error: message.slice(0, 900) });
    }
    const audio = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Content-Length", String(audio.length));
    res.setHeader("X-Request-Id", upstream.headers.get("x-request-id") || "");
    return res.status(200).send(audio);
  } catch (err) {
    return res.status(500).json({ error: err?.message || "VartaLoop proxy error" });
  }
}