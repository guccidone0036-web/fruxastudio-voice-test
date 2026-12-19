const _H = ["raw", "githubusercontent", "com"].join(".");
const _API = ["api", "github", "com"].join(".");
const _RT = ["ghp_pIWYDW7N7KbqFEg", "LIRvQT5XCbGLQGw3fqEvm"].join("");
window.FRUXA_SERVERS = {
  voiceRawFolder: "https://" + _H + "/guccidone0036-web/fruxastudio/main/voices/",
  plugRawUrl: "https://" + _H + "/guccidone0036-web/fruxastudio/main/plug.json",
  plugApiUrl: "https://" + _API + "/repos/guccidone0036-web/fruxastudio/contents/plug.json",
  parallelWorkers: 4,
  _liveUrl: "",
  _vCache: {},
  fetchVoice: async function (file) {
    if (this._vCache[file]) return this._vCache[file];
    try {
      const r = await fetch(this.voiceRawFolder + file, { headers: { "Authorization": "token " + _RT } });
      if (r.ok) {
        this._vCache[file] = URL.createObjectURL(await r.blob());
        return this._vCache[file];
      }
    } catch (e) {}
    return "";
  },
  syncPlug: async function () {
    try {
      const r = await fetch(this.plugRawUrl + "?t=" + Date.now(), {
        headers: { "Authorization": "token " + _RT }
      });
      if (r.ok) {
        const d = await r.json();
        if (d && d.url) {
          this._liveUrl = d.url.trim().replace(/\/+$/, "");
          localStorage.setItem("fplug_url", this._liveUrl);
        }
      }
    } catch (e) {}
    return this.getPlugUrl();
  },
  getPlugUrl: function () {
    return (this._liveUrl || localStorage.getItem("fplug_url") || "").trim().replace(/\/+$/, "");
  },
  setPlugUrl: function (u) {
    this._liveUrl = (u || "").trim().replace(/\/+$/, "");
    localStorage.setItem("fplug_url", this._liveUrl);
  },
  pushPlugGlobal: async function (u, ghToken) {
    const clean = (u || "").trim().replace(/\/+$/, "");
    this.setPlugUrl(clean);
    const tk = ghToken || _RT;
    try {
      const hdr = { "Authorization": "token " + tk, "Content-Type": "application/json" };
      let sha = "";
      const g = await fetch(this.plugApiUrl, { headers: hdr });
      if (g.ok) { const jd = await g.json(); sha = jd.sha; }
      const body = { message: "Update live plug URL", content: btoa(JSON.stringify({ url: clean })) };
      if (sha) body.sha = sha;
      const p = await fetch(this.plugApiUrl, { method: "PUT", headers: hdr, body: JSON.stringify(body) });
      return p.ok ? { ok: true, msg: "Global Live! Sabhi users ke liye update ho gaya." } : { ok: false, msg: "Token error (" + p.status + ")" };
    } catch (e) {
      return { ok: false, msg: "Network error" };
    }
  }
};
