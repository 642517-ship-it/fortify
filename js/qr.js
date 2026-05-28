/* ===========================
   QR Tool - Generate & Show
=========================== */

const QRTool = (function() {

  function show(text) {
    if (!text) return;
    if (text.length > 2500) {
      App.toast('النص طويل جداً للـ QR (الحد ~2500 حرف)', 'warning');
      return;
    }
    if (!window.QRCode) {
      App.toast('مكتبة QR لم تُحمَّل بعد', 'error');
      return;
    }

    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.7);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000; padding: 20px;
      backdrop-filter: blur(5px);
    `;
    modal.innerHTML = `
      <div style="background: white; border-radius: 16px; padding: 24px; max-width: 400px; width: 100%; text-align: center;">
        <h3 style="font-size:18px;font-weight:700;margin-bottom:16px;">📱 QR Code</h3>
        <div id="qr-canvas-container" style="background:white;padding:16px;border-radius:12px;display:inline-block;"></div>
        <p style="font-size:13px;color:var(--text-secondary);margin-top:12px;line-height:1.6;">
          امسح الـ QR من جهاز آخر باستخدام Fortify
        </p>
        <div style="display:flex;gap:8px;margin-top:16px;justify-content:center;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="qr-download-btn">
            ⬇️ تحميل
          </button>
          <button class="btn btn-secondary btn-sm" id="qr-close-btn">
            إغلاق
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
    modal.querySelector('#qr-close-btn').addEventListener('click', () => modal.remove());

    const container = modal.querySelector('#qr-canvas-container');
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    QRCode.toCanvas(canvas, text, {
      width: 280,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0f172a', light: '#ffffff' }
    }, (err) => {
      if (err) {
        container.innerHTML = '<div style="color:red;padding:20px;">فشل توليد QR</div>';
        console.error(err);
      }
    });

    modal.querySelector('#qr-download-btn').addEventListener('click', () => {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `fortify-qr-${Date.now()}.png`;
      a.click();
      App.toast('تم التحميل', 'success');
    });
  }

  return { show };

})();

window.QRTool = QRTool;
