/* ===========================
   Fortify - Method Page
   صفحة تشفير لطريقة محددة
=========================== */

window.Pages = window.Pages || {};

Pages.method = (function() {

  const METHOD_INFO = {
    'zero-width': {
      icon: '👻',
      title: 'الأحرف الخفية',
      handler: 'ZeroWidth',
      hasPassword: false,
      hasCover: true,
      hasStyle: false,
      hint: 'الرسالة ستختفي تماماً داخل نص الغلاف. قد تُزال من بعض المنصات.'
    },
    'symbolic': {
      icon: '𓂀',
      title: 'الترميز الفني',
      handler: 'Symbolic',
      hasPassword: false,
      hasCover: false,
      hasStyle: true,
      hint: 'الرموز ستظهر بشكل فني. مثالية لتجاوز فلاتر الكلمات.'
    },
    'homoglyph': {
      icon: '👁️',
      title: 'الأحرف الشبيهة',
      handler: 'Homoglyph',
      hasPassword: false,
      hasCover: false,
      hasStyle: false,
      hasIntensity: true,
      hint: 'النص يبقى مقروءاً لكن الحروف من أبجديات مختلفة.'
    },
    'aes-stego': {
      icon: '🛡️',
      title: 'التشفير المخاباراتي',
      handler: 'AesStego',
      hasPassword: true,
      hasCover: true,
      hasStyle: false,
      hint: '⚠️ كلمة السر مطلوبة لفك التشفير. لا يمكن استرجاعها إذا نُسيت.'
    },
    'fusion': {
      icon: '🌟',
      title: 'الدمج الإبداعي',
      handler: 'Fusion',
      hasPassword: true,
      hasCover: true,
      hasStyle: true,
      hint: 'الأكثر توازناً. ثلاث طبقات حماية، خفيف الحجم، مرن.'
    }
  };

  let currentMethod = null;
  let customCoversList = [];

  async function render(methodId) {
    if (!methodId || !METHOD_INFO[methodId]) {
      App.navigate('encrypt');
      return;
    }

    currentMethod = methodId;
    customCoversList = await Storage.getCustomCovers();
    const info = METHOD_INFO[methodId];

    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('encrypt')">→</button>
        <div>
          <div style="font-size:13px;color:var(--text-secondary)">طريقة التشفير</div>
          <h1 class="page-title">${info.icon} ${info.title}</h1>
        </div>
      </div>

      <div class="alert alert-info">
        💡 ${info.hint}
      </div>

      <div class="card">
        <div class="field">
          <label class="label">📝 الرسالة السرية</label>
          <textarea id="input-text" class="textarea" placeholder="اكتب الرسالة هنا..."></textarea>
        </div>

        ${info.hasStyle ? renderStylePicker() : ''}
        ${info.hasIntensity ? renderIntensityPicker() : ''}
        ${info.hasPassword ? renderPasswordField() : ''}
        ${info.hasCover ? renderCoverField() : ''}

        <button class="btn btn-primary btn-block mt-md" onclick="Pages.method.doEncrypt()">
          🔒 تشفير الآن
        </button>

        <div id="result-area" class="hidden"></div>
      </div>
    `;

    App.render(html);
  }

  function renderStylePicker() {
    return `
      <div class="field">
        <label class="label">🎨 نمط الرموز</label>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
          <button class="btn btn-secondary btn-sm style-btn active" data-style="hiero"
                  onclick="Pages.method.selectStyle(this)">𓂀 هيروغليفي</button>
          <button class="btn btn-secondary btn-sm style-btn" data-style="math"
                  onclick="Pages.method.selectStyle(this)">∑ رياضي</button>
          <button class="btn btn-secondary btn-sm style-btn" data-style="runic"
                  onclick="Pages.method.selectStyle(this)">ᚠ روني</button>
        </div>
      </div>
    `;
  }

  function renderIntensityPicker() {
    return `
      <div class="field">
        <label class="label">🎚️ مستوى الاستبدال</label>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
          <button class="btn btn-secondary btn-sm intensity-btn active" data-level="light"
                  onclick="Pages.method.selectIntensity(this)">🪶 خفيف</button>
          <button class="btn btn-secondary btn-sm intensity-btn" data-level="medium"
                  onclick="Pages.method.selectIntensity(this)">⚖️ متوسط</button>
          <button class="btn btn-secondary btn-sm intensity-btn" data-level="max"
                  onclick="Pages.method.selectIntensity(this)">🔥 أقصى</button>
        </div>
      </div>
    `;
  }

  function renderPasswordField() {
    return `
      <div class="field">
        <label class="label">🔑 كلمة السر</label>
        <div class="pwd-wrap">
          <input type="password" id="input-password" class="input"
                 placeholder="كلمة سر سرية بينك وبين المستلم">
          <button type="button" class="pwd-toggle"
                  onclick="App.togglePassword('input-password', this)" title="إظهار">👁️</button>
        </div>
      </div>
    `;
  }

  function renderCoverField() {
    const customs = customCoversList.map(c => `
      <option value="custom:${c.id}">⭐ ${App.escapeHtml(c.title)}</option>
    `).join('');

    const presetsByCategory = getCoversByCategory();
    const presetsOptions = Object.entries(presetsByCategory).map(([cat, items]) => `
      <optgroup label="${cat}">
        ${items.map(c => `<option value="preset:${c.id}">${App.escapeHtml(c.title)}</option>`).join('')}
      </optgroup>
    `).join('');

    return `
      <div class="field">
        <label class="label">📜 نص الغلاف (ما يراه الناس)</label>
        <select id="cover-preset" class="select" onchange="Pages.method.loadCover()">
          <option value="">-- اختر نصاً جاهزاً أو اكتب يدوياً --</option>
          ${customs ? `<optgroup label="نصوصي المخصصة">${customs}</optgroup>` : ''}
          ${presetsOptions}
        </select>
        <textarea id="input-cover" class="textarea mt-sm"
                  placeholder="نص بريء يراه الناس..."></textarea>
      </div>
    `;
  }

  function selectStyle(btn) {
    document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }

  function selectIntensity(btn) {
    document.querySelectorAll('.intensity-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }

  function loadCover() {
    const val = document.getElementById('cover-preset').value;
    if (!val) return;
    const [type, id] = val.split(':');
    const textarea = document.getElementById('input-cover');
    if (type === 'preset') {
      const cover = getCoverById(id);
      if (cover) textarea.value = cover.text;
    } else if (type === 'custom') {
      const cover = customCoversList.find(c => c.id === parseInt(id));
      if (cover) textarea.value = cover.text;
    }
  }

  function getSelectedStyle() {
    const el = document.querySelector('.style-btn.active');
    return el ? el.dataset.style : 'hiero';
  }

  function getSelectedIntensity() {
    const el = document.querySelector('.intensity-btn.active');
    return el ? el.dataset.level : 'light';
  }

  async function doEncrypt() {
    const input = document.getElementById('input-text').value.trim();
    if (!input) { App.toast('اكتب الرسالة أولاً', 'warning'); return; }

    const info = METHOD_INFO[currentMethod];
    const opts = {};

    if (info.hasPassword) {
      opts.password = document.getElementById('input-password').value;
      if (!opts.password) { App.toast('كلمة السر مطلوبة', 'warning'); return; }
    }
    if (info.hasCover) {
      opts.cover = document.getElementById('input-cover').value.trim();
      if (!opts.cover) { App.toast('نص الغلاف مطلوب', 'warning'); return; }
    }
    if (info.hasStyle) opts.style = getSelectedStyle();
    if (info.hasIntensity) opts.level = getSelectedIntensity();

    try {
      const cipher = window[info.handler];
      if (!cipher) throw new Error('Cipher handler not found');

      const result = await cipher.encrypt(input, opts);

      const settings = Storage.getSettings();
      if (settings.autoSaveHistory) {
        Storage.addHistory({
          method: currentMethod,
          operation: 'encrypt',
          input,
          output: result,
          meta: { style: opts.style, level: opts.level, hasPassword: !!opts.password }
        });
      }

      showResult(result);
    } catch(e) {
      console.error(e);
      App.toast('❌ ' + (e.message || 'فشل التشفير'), 'error');
    }
  }

  function showResult(result) {
    const area = document.getElementById('result-area');
    area.classList.remove('hidden');
    area.innerHTML = `
      <div class="result-box mt-md fade-in">
        <label class="label">📋 النتيجة</label>
        <textarea id="result-text" class="textarea" readonly>${App.escapeHtml(result)}</textarea>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" onclick="Pages.method.copyResult()">
            📋 نسخ
          </button>
          <button class="btn btn-secondary btn-sm" onclick="Pages.method.shareResult()">
            📤 مشاركة
          </button>
          <button class="btn btn-secondary btn-sm" onclick="Pages.method.showQR()">
            📱 QR Code
          </button>
        </div>
      </div>
    `;
    setTimeout(() => {
      area.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }

  function copyResult() {
    const text = document.getElementById('result-text').value;
    App.copyToClipboard(text);
  }

  function shareResult() {
    const text = document.getElementById('result-text').value;
    App.shareText(text);
  }

  function showQR() {
    const text = document.getElementById('result-text').value;
    if (window.QRTool) QRTool.show(text);
    else App.toast('QR غير متاح', 'warning');
  }

  return {
    render, selectStyle, selectIntensity, loadCover,
    doEncrypt, copyResult, shareResult, showQR
  };

})();
