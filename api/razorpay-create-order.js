import crypto from "crypto";

const PLANS = {
  basic: { name: "Basic", amount: 9900, quota: 60000 },
  premium: { name: "Premium", amount: 19900, quota: 140000 }
};
const GOOGLE_CLIENT_ID = "22234869576-736609ih61cak1deh7ns8l1rtajekugv.apps.googleusercontent.com";

async function verifyGoogle(idToken) {
  if (!idToken) throw new Error("Please sign in with Google first.");
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken));
  if (!r.ok) throw new Error("Google login verification failed. Please login again.");
  const p = await r.json();
  if (p.aud !== GOOGLE_CLIENT_ID || p.email_verified !== "true" || !p.email) throw new Error("Google account verification failed.");
  return p.email.toLowerCase();
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return res.status(503).json({ error: "Razorpay live keys are not configured in Vercel." });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const plan = PLANS[String(body.plan || "").toLowerCase()];
    if (!plan) return res.status(400).json({ error: "Choose Basic or Premium plan." });
    const verifiedEmail = await verifyGoogle(String(body.googleCredential || ""));
    if (verifiedEmail !== String(body.email || "").toLowerCase()) return res.status(401).json({ error: "Google account mismatch. Please login again." });
    const receipt = "fruxa_" + Date.now().toString(36);
    const upstream = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64"),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: plan.amount,
        currency: "INR",
        receipt,
        notes: { app: "Fruxa Voice Studio", plan: String(body.plan).toLowerCase(), email: verifiedEmail, quota: String(plan.quota), duration_days: "30" }
      })
    });
    const raw = await upstream.text();
    if (!upstream.ok) return res.status(502).json({ error: "Razorpay order error: " + raw.slice(0, 500) });
    const order = JSON.parse(raw);
    return res.status(200).json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId, plan: String(body.plan).toLowerCase(), email: verifiedEmail });
  } catch (e) {
    return res.status(400).json({ error: e?.message || "Unable to create payment order." });
  }
}