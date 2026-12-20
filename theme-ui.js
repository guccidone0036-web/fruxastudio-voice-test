window.FRUXA_UI = {
  _init: false,
  svg: {
    wave: '<svg width="38" height="38" viewBox="0 0 40 40" fill="none"><defs><linearGradient id="g1" x1="0" y1="0" x2="40" y2="40"><stop stop-color="#60a5fa"/><stop offset="1" stop-color="#c084fc"/></linearGradient></defs><path d="M6 10L22 20L6 30V10Z" fill="url(#g1)"/><rect x="25" y="13" width="3" height="14" rx="1.5" fill="#a855f7"/><rect x="30" y="9" width="3" height="22" rx="1.5" fill="#60a5fa"/><rect x="35" y="15" width="3" height="10" rx="1.5" fill="#c084fc"/></svg>',
    headphone: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    history: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
    mic: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/></svg>',
    rocket: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>',
    logout: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    pen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c084fc" stroke-width="2.2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    cloud: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
    dl: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>',
    play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
  },
  avatar: function (isFem, idx) {
    const bg = ["#38bdf8", "#a855f7", "#ec4899", "#10b981", "#f59e0b"][idx % 5];
    const hair = isFem
      ? '<path d="M11 22c0-9 18-9 18 0v10c-2-3-3-7-3-7s-4 2-6 2-6-2-6-2-1 4-3 7V22z" fill="#1e1b4b"/><circle cx="20" cy="11" r="2.2" fill="#f43f5e"/>'
      : '<path d="M12 19c0-7 16-7 16 0-2-2-5-3-8-3s-6 1-8 3z" fill="#1e1b4b"/>';
    const bindi = isFem ? '<circle cx="20" cy="19.5" r="1" fill="#ef4444"/>' : '';
    return `<div style="width:44px;height:44px;border-radius:50%;background:${bg};border:2px solid #fff;box-shadow:0 0 12px ${bg};display:grid;place-items:center;flex-shrink:0;overflow:hidden"><svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="21" r="8" fill="#fed7aa"/>${hair}${bindi}<circle cx="17.2" cy="21" r="1.1" fill="#0f172a"/><circle cx="22.8" cy="21" r="1.1" fill="#0f172a"/><path d="M17.5 24.5q2.5 2 5 0" stroke="#9a3412" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M10 38c1-6 19-6 20 0" fill="${isFem ? '#db2777' : '#2563eb'}"/></svg></div>`;
  },
    injectCSS: function () {
    if (document.getElementById("fruxa-neon-css")) return;
    const st = document.createElement("style");
    st.id = "fruxa-neon-css";
    st.textContent = `
      body{background:radial-gradient(circle at top,#2b160b 0%,#170b06 58%,#0b0503 100%)!important;color:#f8fafc!important}
      .c{background:linear-gradient(165deg,rgba(45,25,14,.96),rgba(22,11,6,.98))!important;border:1.5px solid rgba(180,110,65,.42)!important;box-shadow:0 6px 24px rgba(0,0,0,.7),inset 0 0 12px rgba(180,100,50,.12)!important;border-radius:18px!important}
      .fx-hero{background:linear-gradient(135deg,#1e1145 0%,#0f1e4a 50%,#1b1448 100%)!important;border:1.5px solid #6366f1!important;box-shadow:0 0 26px rgba(79,70,229,.4)!important}
      button,label.fx-pill{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;border-radius:999px!important;font-weight:700!important;padding:6px 11px!important;font-size:11.5px!important;white-space:nowrap!important;transition:.2s!important}
      .btn-blue{background:linear-gradient(135deg,#073b66,#0c4a82)!important;border:1.2px solid #38bdf8!important;box-shadow:0 0 12px rgba(14,165,233,.45)!important;color:#e0f2fe!important}
      .btn-green{background:linear-gradient(135deg,#044230,#065f46)!important;border:1.2px solid #34d399!important;box-shadow:0 0 12px rgba(16,185,129,.45)!important;color:#d1fae5!important}
      .btn-orange{background:linear-gradient(135deg,#5c2d06,#7c3a08)!important;border:1.2px solid #fbbf24!important;box-shadow:0 0 12px rgba(245,158,11,.45)!important;color:#fef3c7!important}
      .btn-red{background:linear-gradient(135deg,#580c22,#7a112f)!important;border:1.2px solid #fb7185!important;box-shadow:0 0 12px rgba(244,63,94,.45)!important;color:#ffe4e6!important}
      .btn-purple{background:linear-gradient(135deg,#3b1578,#4c1d95)!important;border:1.2px solid #c084fc!important;box-shadow:0 0 14px rgba(168,85,247,.5)!important;color:#f3e8ff!important}
      .btn-pink{background:linear-gradient(135deg,#5e1038,#7d164b)!important;border:1.2px solid #f472b6!important;box-shadow:0 0 14px rgba(236,72,153,.5)!important;color:#fce7f3!important}
      .e{background:#052e22!important;color:#6ee7b7!important;border:1.2px solid #10b981!important;box-shadow:0 0 8px rgba(16,185,129,.25)!important;font-weight:700!important}
      textarea#sc{background:#02040c!important;border:1.5px solid #0ea5e9!important;box-shadow:0 0 16px rgba(14,165,233,.25)!important;border-radius:14px!important;color:#f8fafc!important}
      .stats{grid-template-columns:repeat(4,1fr)!important;gap:6px!important}
      .sbox{border-radius:14px!important;padding:8px 7px!important;border:1px solid rgba(255,255,255,.14)!important}
      .sbox:nth-child(1){background:linear-gradient(145deg,#180b3b,#0e0724)!important}
      .sbox:nth-child(2){background:linear-gradient(145deg,#04291f,#021711)!important}
      .sbox:nth-child(3){background:linear-gradient(145deg,#291103,#170901)!important}
      .sbox:nth-child(4){background:linear-gradient(145deg,#2b0613,#17030a)!important}
      .cast{background:linear-gradient(90deg,#080d24,#050817)!important;border:1.5px solid #38bdf8!important;box-shadow:0 0 14px rgba(56,189,248,.22)!important;border-radius:16px!important;padding:9px 10px!important}
      .fx-prev{background:#060a1c!important;border:1.2px solid #64748b!important;color:#f1f5f9!important}
    `;
    document.head.appendChild(st);
  },
  applyLayout: function () {
    this.injectCSS();
    const cards = document.querySelectorAll(".w > .c");
    if (cards[0] && !this._init) {
      this._init = true;
      cards[0].classList.add("fx-hero");
      const topRow = cards[0].firstElementChild;
      topRow.style.width = "100%";
      topRow.style.display = "flex";
      topRow.style.justifyContent = "space-between";
      topRow.style.alignItems = "center";
      topRow.innerHTML = `<div style="width:34px"></div><div onclick="brandTap()" style="text-align:center;cursor:pointer;user-select:none"><b id="brandName" style="font-size:11px;letter-spacing:1.5px">FRUXA VOICE STUDIO</b></div><div style="width:34px"></div>`;
      const btnRow = cards[0].children[1];
      if (btnRow) { btnRow.style.width = "100%"; btnRow.style.justifyContent = "center"; btnRow.style.marginTop = "8px"; btnRow.style.gap = "7px"; }
      const proBtn=btnRow&&btnRow.querySelector("button[onclick*=proModal]");const cloneBtn=btnRow&&btnRow.querySelector('[data-btn="voiceClone"]');const loginBtn=btnRow&&btnRow.querySelector("#googleLoginBtn");
      if(proBtn){proBtn.textContent="Pro";proBtn.style.order="1";}
      if(cloneBtn){cloneBtn.innerHTML=this.svg.mic+" Voice Clone";cloneBtn.className="btn-blue";cloneBtn.style.order="2";}
      if(loginBtn){loginBtn.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';loginBtn.title="Google Login";loginBtn.style.order="3";loginBtn.style.minWidth="34px";loginBtn.style.padding="6px 9px";}
      const histBtn=btnRow&&btnRow.querySelector('[data-btn="history"]');if(histBtn)histBtn.style.order="4";const upBtn=btnRow&&btnRow.querySelector('[data-btn="upscaler"]');if(upBtn)upBtn.style.order="5";
      const emoBtn=document.querySelector('button[onclick="autoEmo()"]');if(emoBtn){emoBtn.className="btn-orange";emoBtn.style.boxShadow="0 0 14px rgba(245,158,11,.5)";}const checkBtn=document.querySelector('[data-btn="checkScript"]');if(checkBtn){checkBtn.className="btn-blue";checkBtn.innerHTML=this.svg.check+" Check My Script";}
      const edTitle = cards[2] && cards[2].querySelector("b");
      if (edTitle) edTitle.innerHTML = `${this.svg.pen} <span style="font-size:16px;vertical-align:middle">Script Editor</span>`;
      const lbl = cards[2] && cards[2].querySelector("label");
      if (lbl) {
        const inp = lbl.querySelector("input");
        lbl.className = "fx-pill";
        lbl.style.borderColor = "#60a5fa";
        lbl.innerHTML = `${this.svg.cloud} Upload .txt`;
        if (inp) lbl.appendChild(inp);
      }
      document.querySelectorAll(".e").forEach(b => { b.textContent = b.textContent.replace(/[\[\]]/g, ""); });
    }
    const bMap = {
      history: `${this.svg.history} History`,
      voiceClone: `${this.svg.mic} Voice Clone`,
      upscaler: `${this.svg.rocket} 8K Upscaler`,
      logout: `${this.svg.logout} Logout`,
      downloadTxt: `${this.svg.dl} Download .txt`,
      clear: `${this.svg.trash} Clear`,
      checkScript: `${this.svg.check} Check My Script`,
      generate: `${this.svg.play} Generate Audio`
    };
    Object.keys(bMap).forEach(k => {
      const el = document.querySelector(`[data-btn="${k}"]`);
      if (el) el.innerHTML = bMap[k];
    });
    const btnStyles = ["btn-purple", "btn-green", "btn-pink"];
    document.querySelectorAll("#ls .cast").forEach((row, i) => {
      const info = row.firstElementChild;
      const btns = row.lastElementChild;
      if (info && !info.querySelector(".fx-av")) {
        const isFem = /Woman|Girl|Female/i.test(info.textContent);
        const wrap = document.createElement("div");
        wrap.className = "fx-av";
        wrap.style.cssText = "display:flex;align-items:center;gap:10px";
        wrap.innerHTML = this.avatar(isFem, i) + `<div>${info.innerHTML}</div>`;
        info.replaceWith(wrap);
      }
      if (btns) {
        const selBtn = btns.querySelector('[data-btn="selectVoice"]');
        const prvBtn = btns.querySelectorAll("button")[1];
        if (selBtn) { selBtn.className = btnStyles[i % 3]; selBtn.innerHTML = `${this.svg.play} Select Voice`; }
        if (prvBtn) { prvBtn.className = "fx-prev"; prvBtn.innerHTML = `${this.svg.eye} Preview`; }
      }
    });
  }
};
