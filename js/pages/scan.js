/* ===========================
   Page: QR Scanner
=========================== */

window.Pages = window.Pages || {};


Pages.scan = (function() {

  let stream = null;
  let scanning = false;

  function render() {
    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <h1 class="page-title">📷 مسح QR</h1>
      </div>

      <div class="card">
        <p class="text-sm text-secondary" style="margin-bottom:16px;line-height:1.7;">
          امسح QR من جهاز آخر لاستقبال النص المُشفّر بسرعة
        </p>

        <div id="scanner-container" style="background:#000;border-radius:12px;overflow:hidden;position:relative;min-height:300px;display:flex;align-items:center;justify-content:center;">
          <video id="scanner-video" style="width:100%;display:none;" autoplay playsinline></video>
          <div id="scanner-placeholder" style="text-align:center;color:white;padding:40px;">
            <div style="font-size:48px;margin-bottom:12px;">📷</div>
            <div style="font-size:14px;opacity:0.7;">اضغط الزر أدناه لبدء المسح</div>
          </div>
        </div>

        <button id="scan-btn" class="btn btn-primary btn-block mt-md" onclick="Pages.scan.startScan()">
          📷 بدء المسح
        </button>

        <div id="scan-result" class="hidden mt-md"></div>
      </div>

      <div class="alert alert-info mt-md">
        💡 لتوليد QR من رسالة مُشفّرة، شفّر الرسالة أولاً ثم اضغط زر "QR Code" بجانب النتيجة.
      </div>
    `;

    App.render(html);
  }

  async function startScan() {
    const video = document.getElementById('scanner-video');
    const placeholder = document.getElementById('scanner-placeholder');
    const btn = document.getElementById('scan-btn');

    if (scanning) {
      stopScan();
      return;
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      video.srcObject = stream;
      video.style.display = 'block';
      placeholder.style.display = 'none';
      btn.textContent = '⏹️ إيقاف';
      scanning = true;
      scanLoop();
    } catch(e) {
      App.toast('فشل الوصول للكاميرا: ' + e.message, 'error');
    }
  }

  function stopScan() {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    scanning = false;
    const video = document.getElementById('scanner-video');
    const placeholder = document.getElementById('scanner-placeholder');
    const btn = document.getElementById('scan-btn');
    if (video) video.style.display = 'none';
    if (placeholder) placeholder.style.display = 'block';
    if (btn) btn.textContent = '📷 بدء المسح';
  }

  async function scanLoop() {
    if (!scanning) return;
    const video = document.getElementById('scanner-video');
    if (!video || !window.jsQR) {
      setTimeout(scanLoop, 200);
      return;
    }

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      if (code && code.data) {
        stopScan();
        showScanResult(code.data);
        return;
      }
    }
    requestAnimationFrame(scanLoop);
  }

  function showScanResult(text) {
    const area = document.getElementById('scan-result');
    area.classList.remove('hidden');
    area.innerHTML = `
      <div class="result-box fade-in">
        <label class="label">📥 النص المُلتقط:</label>
        <textarea class="textarea" readonly>${App.escapeHtml(text)}</textarea>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="App.copyToClipboard(\`${text.replace(/`/g,'\\`')}\`)">
            📋 نسخ
          </button>
          <button class="btn btn-secondary btn-sm" onclick="App.navigate('home')">
            ↩️ العودة
          </button>
        </div>
      </div>
    `;
  }

  return { render, startScan, stopScan };

})();
