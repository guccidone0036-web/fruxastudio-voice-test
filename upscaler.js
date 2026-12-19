window.FRUXA_UPSCALER = {
  run: async function (fileInput, resSelect, sharpSelect, statEl, prevImg, dlLink) {
    const f = fileInput.files[0];
    if (!f) return alert("Pehle koi image select karein!");
    const plugUrl = window.FRUXA_SERVERS.getPlugUrl();
    if (!plugUrl) return alert("Pehle Owner Settings me Kaggle Plug URL dalein!");
    statEl.textContent = "Kaggle GPU par 8K Upscale ho raha hai...";
    dlLink.style.display = "none";
    const b64 = await new Promise(res => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(f);
    });
    try {
      const resp = await fetch(plugUrl + "/v1/upscale", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": "FRUXA_SHIELD_9921_SEC" },
        body: JSON.stringify({
          image_b64: b64,
          target_width: +resSelect.value,
          sharpness: +sharpSelect.value
        })
      });
      if (!resp.ok) throw new Error("GPU Upscale Error");
      const data = await resp.json();
      prevImg.src = data.image_b64;
      prevImg.style.display = "block";
      dlLink.href = data.image_b64;
      dlLink.style.display = "block";
      statEl.textContent = "Ready! 8K Ultra-HD Image GPU se taiyar hai.";
    } catch (e) {
      statEl.textContent = "Error: Kaggle Plug Server check karein!";
    }
  }
};
