const GOOGLE_CLIENT_ID = "22234869576-736609ih61cak1deh7ns8l1rtajekugv.apps.googleusercontent.com";
const previewRequests = new Map();

async function verifyGoogle(idToken) {
  if (!idToken) throw new Error("Google login required.");
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken));
  if (!r.ok) throw new Error("Google login verification failed. Please sign in again.");
  const p = await r.json();
  if (p.aud !== GOOGLE_CLIENT_ID || p.email_verified !== "true" || !p.email) throw new Error("Google account is not verified.");
  return p.email.toLowerCase();
}

async function consumeCredits(url, key, email, chars) {
  const r = await fetch(url.replace(/\/$/, "") + "/rest/v1/rpc/fruxa_credit_consume", {
    method: "POST",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ p_email: email, p_chars: chars })
  });
  const raw = await r.text();
  if (!r.ok) throw new Error("Credit check failed: " + raw.slice(0, 250));
  return JSON.parse(raw);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const key = process.env.VARTALOOP_API_KEY;
  if (!key) return res.status(503).json({ error: "VARTALOOP_API_KEY is not configured in Vercel." });
  const base = "https://api.vartaloop.ai";

  try {
    if (req.method === "GET") {
      const action = String(req.query?.action || "voices");
      const path = action === "test" ? "/v1/balance" : "/v1/voices";
      const upstream = await fetch(base + path, { headers: { "x-api-key": key } });
      const raw = await upstream.text();
      if (!upstream.ok) return res.status(upstream.status).json({ error: "VartaLoop connection check failed." });
      if (action === "test") return res.status(200).json({ connected: true });
      return res.status(200).json(JSON.parse(raw));
    }

    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const text = String(body.text || "").trim();
    const voice = String(body.voice || "saanvi").trim().toLowerCase();
    const style = String(body.style || "").trim().toLowerCase();
    const speed = Number(body.speed || 1);
    const email = await verifyGoogle(String(body.googleCredential || ""));
    if (email !== String(body.email || "").trim().toLowerCase()) return res.status(401).json({ error: "Google account mismatch." });
    if (!text) return res.status(400).json({ error: "Text is required." });
    if (text.length > 4000) return res.status(413).json({ error: "Each dialogue must be 4,000 characters or fewer." });

    const isPreview = body.purpose === "preview";
    if (isPreview) {
      if (text.length > 200) return res.status(400).json({ error: "Preview text is too long." });
      const now = Date.now(), last = previewRequests.get(email) || 0;
      if (now - last < 15000) return res.status(429).json({ error: "Please wait before previewing another voice." });
      previewRequests.set(email, now);
    } else {
      const supabaseUrl = process.env.SUPABASE_URL;
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!supabaseUrl || !serviceKey) return res.status(503).json({ error: "Secure credits database is not configured." });
      await consumeCredits(supabaseUrl, serviceKey, email, text.length);
    }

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
      return res.status(upstream.status).json({ error: message.slice(0, 700) });
    }
    const audio = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Content-Length", String(audio.length));
    res.setHeader("X-Request-Id", upstream.headers.get("x-request-id") || "");
    return res.status(200).send(audio);
  } catch (err) {
    return res.status(400).json({ error: err?.message || "VartaLoop proxy error" });
  }
}
