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
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!keyId || !keySecret) return res.status(503).json({ error: "Razorpay live keys are not configured in Vercel." });
  if (!supabaseUrl || !supabaseServiceKey) return res.status(503).json({ error: "Secure credits database is not configured in Vercel yet." });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const planId = String(body.plan || "").toLowerCase();
    const plan = PLANS[planId];
    if (!plan) return res.status(400).json({ error: "Invalid plan." });
    const verifiedEmail = await verifyGoogle(String(body.googleCredential || ""));
    if (verifiedEmail !== String(body.email || "").toLowerCase()) return res.status(401).json({ error: "Google account mismatch." });
    const orderId = String(body.razorpay_order_id || "");
    const paymentId = String(body.razorpay_payment_id || "");
    const signature = String(body.razorpay_signature || "");
    if (!orderId || !paymentId || !signature) return res.status(400).json({ error: "Payment verification fields missing." });
    const expected = crypto.createHmac("sha256", keySecret).update(orderId + "|" + paymentId).digest("hex");
    const a = Buffer.from(expected, "hex"), b = Buffer.from(signature, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: "Invalid Razorpay payment signature." });
    const auth = "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64");
    const [payRes, orderRes] = await Promise.all([
      fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId), { headers: { Authorization: auth } }),
      fetch("https://api.razorpay.com/v1/orders/" + encodeURIComponent(orderId), { headers: { Authorization: auth } })
    ]);
    if (!payRes.ok || !orderRes.ok) return res.status(502).json({ error: "Could not confirm payment with Razorpay." });
    const payment = await payRes.json(), order = await orderRes.json();
    if (payment.order_id !== orderId || order.id !== orderId || payment.status !== "captured" || order.status !== "paid") return res.status(402).json({ error: "Payment is not captured yet. Plan remains inactive." });
    if (payment.amount !== plan.amount || order.amount !== plan.amount || payment.currency !== "INR" || order.currency !== "INR") return res.status(400).json({ error: "Payment amount/currency mismatch." });
    if (String(order.notes?.plan || "").toLowerCase() !== planId || String(order.notes?.email || "").toLowerCase() !== verifiedEmail) return res.status(400).json({ error: "Order does not match this Google account or plan." });
    const dbRes = await fetch(supabaseUrl.replace(/\\/$/, "") + "/rest/v1/rpc/fruxa_credit_payment", {\n      method: "POST",\n      headers: { apikey: supabaseServiceKey, Authorization: "Bearer " + supabaseServiceKey, "Content-Type": "application/json" },\n      body: JSON.stringify({ p_payment_id: paymentId, p_order_id: orderId, p_email: verifiedEmail, p_plan_id: planId, p_amount_paise: plan.amount, p_credits_chars: plan.quota, p_currency: "INR" })\n    });\n    const dbRaw = await dbRes.text();\n    if (!dbRes.ok) return res.status(502).json({ error: "Payment verified, but secure crediting failed. Contact support with payment ID " + paymentId + ". Details: " + dbRaw.slice(0, 300) });\n    const creditResult = JSON.parse(dbRaw);\n    return res.status(200).json({ verified: true, credited: creditResult.credited, plan: planId, planName: plan.name, email: verifiedEmail, purchasedCredits: plan.quota, balanceChars: creditResult.balance_chars, paymentId, orderId });
  } catch (e) {
    return res.status(400).json({ error: e?.message || "Payment verification failed." });
  }
}