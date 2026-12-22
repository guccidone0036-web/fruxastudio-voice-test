// Fruxa 8K Upscaler - browser/client-side Canvas processing only. No server or GPU plug required.
window.FRUXA_UPSCALER = {
  run: async function (fileInput, resSelect, sharpSelect, statEl, prevImg, dlLink) {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return alert("Pehle koi image select karein!");

    statEl.textContent = "Browser mein Ultra-HD upscale ho raha hai...";
    dlLink.style.display = "none";
    prevImg.style.display = "none";

    let objectUrl = null;
    try {
      objectUrl = URL.createObjectURL(file);
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = objectUrl;
      });

      const targetWidth = parseInt(resSelect.value, 10);
      const ratio = img.height / img.width;
      const targetHeight = Math.round(targetWidth * ratio);
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      // Detail/sharpen modes from Fruxa Upscale, mapped to Voice Studio's existing selector.
      const mode = String(sharpSelect.value);
      const mix = mode === "1" ? 0.22 : mode === "3" ? 0.60 : 0.45;
      if (targetWidth * targetHeight > 18000000) {
        statEl.textContent = "8K image is large; device memory may be limited. Processing...";
      }
      if (mix > 0) {
        const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
        const data = imageData.data;
        const copy = new Uint8ClampedArray(data);
        for (let y = 1; y < targetHeight - 1; y++) {
          for (let x = 1; x < targetWidth - 1; x++) {
            const idx = (y * targetWidth + x) * 4;
            for (let ch = 0; ch < 3; ch++) {
              const center = copy[idx + ch] * 5;
              const neighbors = copy[((y - 1) * targetWidth + x) * 4 + ch] +
                copy[((y + 1) * targetWidth + x) * 4 + ch] +
                copy[(y * targetWidth + x - 1) * 4 + ch] +
                copy[(y * targetWidth + x + 1) * 4 + ch];
              const sharp = center - neighbors;
              data[idx + ch] = copy[idx + ch] * (1 - mix) + sharp * mix;
            }
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }

      // Use a scaled preview so displaying 8K doesn't overload the page.
      const preview = document.createElement("canvas");
      const pw = Math.min(1600, targetWidth);
      const ph = Math.round(pw * ratio);
      preview.width = pw;
      preview.height = ph;
      preview.getContext("2d").drawImage(canvas, 0, 0, pw, ph);
      prevImg.src = preview.toDataURL("image/jpeg", 0.92);
      prevImg.style.display = "block";

      const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("PNG export failed")), "image/png"));
      if (dlLink.dataset.blobUrl) URL.revokeObjectURL(dlLink.dataset.blobUrl);
      const blobUrl = URL.createObjectURL(blob);
      dlLink.dataset.blobUrl = blobUrl;
      const name = file.name.replace(/\.[^/.]+$/, "") || "fruxa-image";
      dlLink.href = blobUrl;
      dlLink.download = name + "_" + (targetWidth === 7680 ? "8K" : "4K") + "_UltraHD.png";
      dlLink.style.display = "block";
      statEl.textContent = "Ready! Upscaled to " + targetWidth + "×" + targetHeight + " (Ultra-HD) — processed in your browser.";
    } catch (e) {
      console.error(e);
      statEl.textContent = "Device memory limit ya browser Canvas error. Mobile par 4K try karein.";
      alert("Device memory limit reached. Mobile par 4K resolution try karein.");
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }
};
