const GOOGLE_CLIENT_ID = "22234869576-736609ih61cak1deh7ns8l1rtajekugv.apps.googleusercontent.com";
async function verifyGoogle(idToken) {
  if (!idToken) throw new Error("Google login required.");
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken));
  if (!r.ok) throw new Error("Google login verification failed. Please sign in again.");
  const p = await r.json();
  if (p.aud !== GOOGLE_CLIENT_ID || p.email_verified !== "true" || !p.email) throw new Error("Google account is not verified.");
  return p.email.toLowerCase();
}
async function rpc(url,key,name,args) {
  const r = await fetch(url.replace(/\\/$/,"") + "/rest/v1/rpc/" + name, {
    method:"POST", headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"}, body:JSON.stringify(args)
  });
  const t=await r.text(); if(!r.ok) throw new Error(t.slice(0,300)); return JSON.parse(t);
}
export default async function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="POST") return res.status(405).json({error:"POST only"});
  const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) return res.status(503).json({error:"Credits database is not configured."});
  try {
    const b=typeof req.body==="string"?JSON.parse(req.body):(req.body||{});
    const email=await verifyGoogle(String(b.googleCredential||""));
    if(email!==String(b.email||"").toLowerCase()) return res.status(401).json({error:"Google account mismatch."});
    const isOwner = email === "guccidone0036@gmail.com";
    if(isOwner && b.action === "consume") {
      const chars=Number(b.chars);
      if(!Number.isSafeInteger(chars)||chars<=0) return res.status(400).json({error:"Invalid usage amount."});
      return res.status(200).json({ok:true,owner:true,balanceChars:999999999});
    }
    if(isOwner) return res.status(200).json({ok:true,email,owner:true,balanceChars:999999999});
    if(b.action==="consume") {
      const chars=Number(b.chars);
      if(!Number.isSafeInteger(chars)||chars<=0) return res.status(400).json({error:"Invalid usage amount."});
      const balance=await rpc(url,key,"fruxa_credit_consume",{p_email:email,p_chars:chars});
      return res.status(200).json({ok:true,balanceChars:balance});
    }
    const deviceKey=String(b.deviceKey||"");
    const offerActive=Date.now() < Date.parse("2026-12-25T18:30:00Z");
    const balance=await rpc(url,key,"fruxa_claim_device_gift",{p_email:email,p_device_hash:deviceKey,p_offer_active:offerActive});
    return res.status(200).json({ok:true,email,balanceChars:balance});
  } catch(e) { return res.status(400).json({error:e?.message||"Credits request failed."}); }
}