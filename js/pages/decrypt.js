/* ===========================
   Fortify - Auto Decrypt Page
   فك تشفير ذكي يجرّب الطرق الخمس
=========================== */

window.Pages = window.Pages || {};

Pages.decrypt = (function() {

  function render() {
    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <div>
          <h1 class="page-title">🔓 فك تشفير ذكي</h1>
          <div style="font-size:13px;color:var(--text-secondary)">التطبيق يكشف الطريقة تلقائياً</div>
        </div>
      </div>

      <div class="alert alert-info">
        💡 الصق النص المُشفّر وسيُحاول التطبيق فك تشفيره بكل الطرق تلقائياً.
        إذا كانت الرسالة محمية بكلمة سر، أضفها في الحقل المخصص.
      </div>

      <div class="card">
        <div class="field">
          <label class="label">📥 النص المُشفّر</label>
          <textarea id="decrypt-input" class="textarea" placeholder="الصق النص هنا..."
                    style="min-height:120px;"></textarea>
        </div>

        <div class="field">
          <label class="label">
            🔑 كلمة السر <span style="font-weight:400;font-size:12px;color:var(--text-tertiary);">(اختياري - فقط إذا كانت الرسالة محمية)</span>
          </label>
          <div class="pwd-wrap">
            <input type="password" id="decrypt-password" class="input"
                   placeholder="اتركه فارغاً إذا لا توجد كلمة سر">
            <button type="button" class="pwd-toggle"
                    onclick="App.togglePassword('decrypt-password', this)" title="إظهار">👁️</button>
          </div>
        </div>

        <button class="btn btn-primary btn-block mt-md" onclick="Pages.decrypt.doDecrypt()">
          🔓 فك التشفير الآن
        </button>

        <div id="decrypt-result" class="hidden"></div>
      </div>
    `;

    App.render(html);
  }

  // ===== Auto Decrypt Logic =====
  async function doDecrypt() {
    const input = document.getElementById('decrypt-input').value.trim();
    const password = document.getElementById('decrypt-password').value;

    if (!input) {
      App.toast('الصق النص المُشفّر أولاً', 'warning');
      return;
    }

    // عرض حالة التحميل
    showLoading();

    // تأخير صغير لإظهار loading state
    await new Promise(r => setTimeout(r, 100));

    try {
      const result = await tryAllMethods(input, password);

      if (result.success) {
        showSuccess(result.text);

        // حفظ في التاريخ (بدون كلمة السر)
        const settings = Storage.getSettings();
        if (settings.autoSaveHistory) {
          Storage.addHistory({
            method: result.method,
            operation: 'decrypt',
            input,
            output: result.text,
            meta: { autoDetected: true }
          });
        }
      } else {
        showError(result.error, result.needsPassword);
      }
    } catch(e) {
      console.error(e);
      showError('حدث خطأ غير متوقع: ' + e.message);
    }
  }

  // ===== Try All Methods =====
  async function tryAllMethods(text, password) {
    // 1. فحص أولي: هل النص يحتوي أحرف خفية؟
    const hasZeroWidth = /[\u200B\u200C\u200D\u2060\u2061\u2062\u2063\u2064\u206A\u206B\u206C\u206D\u206E\u206F\uFEFF\u180E]/.test(text);

    // 2. فحص: هل النص يحتوي رموز Symbolic؟ (هيروغليفي/رياضي/روني)
    const hasSymbols = /[\u{13000}-\u{1342F}]/u.test(text)  // هيروغليفي
                     || /[\u2200-\u22FF\u2A00-\u2AFF\u2460-\u2473]/.test(text)  // رياضي
                     || /[\u16A0-\u16FF\u2776-\u277E]/.test(text);  // روني

    // 3. فحص: هل فيه أحرف شبيهة (Cyrillic/Greek)؟
    const hasHomoglyphs = /[а-яА-ЯΑ-ωЀ-ӿꓐ-ꓹ]/.test(text);

    // ====== المحاولات بالترتيب الذكي ======

    // أولاً: إذا فيه أحرف خفية - جرّب طرق الإخفاء
    if (hasZeroWidth) {
      // 1. Zero-Width أولاً (لا يحتاج كلمة سر)
      try {
        const r = await ZeroWidth.decrypt(text);
        if (isValidResult(r)) return { success: true, text: r, method: 'zero-width' };
      } catch(e) { /* تجاهل */ }

      // 2. AES-Stego (يحتاج كلمة سر)
      if (password) {
        try {
          const r = await AesStego.decrypt(text, { password });
          if (isValidResult(r)) return { success: true, text: r, method: 'aes-stego' };
        } catch(e) {
          // إذا فشلت AES بكلمة السر، جرّب Fusion
        }

        // 3. Fusion (يحتاج كلمة سر)
        try {
          const r = await Fusion.decrypt(text, { password });
          if (isValidResult(r)) return { success: true, text: r, method: 'fusion' };
        } catch(e) { /* تجاهل */ }

        // إذا فشلت كلها مع وجود كلمة سر
        return {
          success: false,
          error: 'كلمة السر غير صحيحة',
          needsPassword: false
        };
      }

      // إذا فيه أحرف خفية ولم تنجح ZW وما عنده كلمة سر
      return {
        success: false,
        error: 'هذه الرسالة محمية بكلمة سر',
        needsPassword: true
      };
    }

    // ثانياً: إذا فيه رموز - جرّب Symbolic
    if (hasSymbols) {
      try {
        const r = await Symbolic.decrypt(text, {});
        if (isValidResult(r)) return { success: true, text: r, method: 'symbolic' };
      } catch(e) { /* تجاهل */ }
    }

    // ثالثاً: إذا فيه أحرف شبيهة - جرّب Homoglyph
    if (hasHomoglyphs) {
      try {
        const r = await Homoglyph.decrypt(text, {});
        if (isValidResult(r) && r !== text) {
          return { success: true, text: r, method: 'homoglyph' };
        }
      } catch(e) { /* تجاهل */ }
    }

    // فشل كامل
    return {
      success: false,
      error: 'لم يتم العثور على رسالة مُشفّرة في هذا النص',
      needsPassword: false
    };
  }

  // ===== Validation =====
  function isValidResult(text) {
    if (!text || typeof text !== 'string') return false;
    if (text.length === 0) return false;
    // فحص أن النص يحتوي على أحرف قابلة للقراءة (ليس فقط رموز عشوائية من فك خاطئ)
    // نقبل: عربي، عبري، لاتيني، أرقام، علامات ترقيم شائعة
    const readable = text.match(/[\u0020-\u007E\u00A0-\u024F\u0590-\u05FF\u0600-\u06FF\u0750-\u077F]/g);
    if (!readable) return false;
    // يجب أن تكون أغلبية النص أحرف قابلة للقراءة (90%+)
    if (readable.length < text.length * 0.9) return false;
    // فحص إضافي: ليس فقط أحرف وعلامات ترقيم - يجب أن يحتوي على حروف فعلية
    const letters = text.match(/[a-zA-Z\u0600-\u06FF\u0590-\u05FF]/g);
    if (!letters || letters.length < 2) return false;
    return true;
  }

  // ===== UI States =====
  function showLoading() {
    const area = document.getElementById('decrypt-result');
    area.classList.remove('hidden');
    area.innerHTML = `
      <div class="result-box mt-md fade-in" style="text-align:center;padding:30px;">
        <div style="font-size:36px;margin-bottom:12px;animation:spin 1s linear infinite;display:inline-block;">⚙️</div>
        <div style="font-size:14px;color:var(--text-secondary);">جاري الفك بكل الطرق...</div>
      </div>
      <style>@keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }</style>
    `;
  }

  function showSuccess(text) {
    const area = document.getElementById('decrypt-result');
    area.classList.remove('hidden');
    area.innerHTML = `
      <div class="result-box mt-md fade-in" style="background:linear-gradient(135deg,#d1fae5 0%,#a7f3d0 100%);border-color:#6ee7b7;">
        <label class="label" style="color:#065f46;">✅ تم فك التشفير بنجاح</label>
        <textarea id="result-text" class="textarea" readonly
                  style="background:white;font-size:16px;min-height:100px;">${App.escapeHtml(text)}</textarea>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" onclick="Pages.decrypt.copyResult()">
            📋 نسخ
          </button>
          <button class="btn btn-secondary btn-sm" onclick="Pages.decrypt.shareResult()">
            📤 مشاركة
          </button>
          <button class="btn btn-secondary btn-sm" onclick="Pages.decrypt.tryAnother()">
            🔄 رسالة أخرى
          </button>
        </div>
      </div>
    `;
    setTimeout(() => {
      const el = document.getElementById('decrypt-result');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }

  function showError(msg, needsPassword = false) {
    const area = document.getElementById('decrypt-result');
    area.classList.remove('hidden');
    area.innerHTML = `
      <div class="alert ${needsPassword ? 'alert-warning' : 'alert-error'} mt-md fade-in" style="text-align:center;">
        <div style="font-size:32px;margin-bottom:8px;">
          ${needsPassword ? '🔑' : '❌'}
        </div>
        <div style="font-weight:600;margin-bottom:6px;">${App.escapeHtml(msg)}</div>
        ${needsPassword ? `
          <div style="font-size:13px;margin-top:8px;">
            اطلب كلمة السر من المُرسِل ثم أضفها في الحقل وحاول مرة أخرى
          </div>
        ` : `
          <div style="font-size:13px;margin-top:8px;">
            تأكد من أن النص مُشفّر بـ Fortify ولم يُعدَّل
          </div>
        `}
      </div>
    `;
  }

  function copyResult() {
    const el = document.getElementById('result-text');
    if (el) App.copyToClipboard(el.value);
  }

  function shareResult() {
    const el = document.getElementById('result-text');
    if (el) App.shareText(el.value);
  }

  function tryAnother() {
    document.getElementById('decrypt-input').value = '';
    document.getElementById('decrypt-password').value = '';
    document.getElementById('decrypt-result').classList.add('hidden');
    document.getElementById('decrypt-input').focus();
  }

  return {
    render,
    doDecrypt,
    copyResult,
    shareResult,
    tryAnother
  };

})();
