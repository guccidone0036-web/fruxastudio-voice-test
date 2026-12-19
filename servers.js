const _HOST = ["raw", "githubusercontent", "com"].join(".");
window.FRUXA_SERVERS = {
  voiceRawFolder: "https://" + _HOST + "/guccidone0036-web/fruxastudio-voice-test/main/voices/",
  plugRawUrl: "",
  plugApiUrl: "",
  parallelWorkers: 3,
  _liveUrl: "",
  _vCache: {},
  fetchVoice: async function (file) {
    if (this._vCache[file]) return this._vCache[file];
    const urls = ["/voices/" + encodeURIComponent(file), this.voiceRawFolder + encodeURIComponent(file)];
    for (const url of urls) {
      try {
        const response = await fetch(url, { cache: "force-cache" });
        if (!response.ok) continue;
        const blob = await response.blob();
        if (!blob.size || !blob.type.startsWith("audio/")) continue;
        const audioUrl = URL.createObjectURL(blob);
        this._vCache[file] = audioUrl;
        return audioUrl;
      } catch (error) {}
    }
    throw new Error("Voice audio file load nahi hui: " + file);
  },
  syncPlug: async function () {
    return this.getPlugUrl();
  },
  getPlugUrl: function () {
    return (this._liveUrl || localStorage.getItem("fplug_url") || this.plugRawUrl || "").trim().replace(/\/+$/, "");
  },
  setPlugUrl: function (url) {
    this._liveUrl = (url || "").trim().replace(/\/+$/, "");
    localStorage.setItem("fplug_url", this._liveUrl);
  },
  pushPlugGlobal: async function (url) {
    this.setPlugUrl(url);
    return { ok: true, msg: "Saved locally in this test site only." };
  }
};