/* ===========================
   Fortify - Password Generator
   مولّد كلمات السر القوية
=========================== */

window.Pages = window.Pages || {};

Pages.passgen = (function() {

  const CHARS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    nums: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
  };

  let currentPassword = '';

  function render() {
    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <div>
          <h1 class="page-title">🔑 مولّد كلمات السر</h1>
          <div style="font-size:13px;color:var(--text-secondary)">أنشئ كلمات سر قوية وآمنة</div>
        </div>
      </div>

      <div class="card">
        <!-- Output display -->
        <div class="passgen-output" id="passgen-output">
          <div class="passgen-value" id="passgen-value">اضغط "توليد" لإنشاء كلمة سر</div>
          <button class="icon-btn" onclick="Pages.passgen.copyPassword()" title="نسخ">📋</button>
        </div>

        <!-- Strength bar -->
        <div id="strength-bar" class="hidden" style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:12px;font-weight:600;color:var(--text-secondary);">قوة كلمة السر:</span>
            <span id="strength-label" style="font-size:12px;font-weight:700;">-</span>
          </div>
          <div style="background:var(--bg-secondary);height:6px;border-radius:3px;overflow:hidden;">
            <div id="strength-fill" style="height:100%;width:0;transition:all 0.3s;"></div>
          </div>
        </div>

        <!-- Length options -->
        <div class="field mt-lg">
          <label class="label">📏 الطول</label>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
            <button class="btn btn-secondary btn-sm length-btn" data-length="8"
                    onclick="Pages.passgen.selectLength(this)">8</button>
            <button class="btn btn-secondary btn-sm length-btn active" data-length="12"
                    onclick="Pages.passgen.selectLength(this)">12</button>
            <button class="btn btn-secondary btn-sm length-btn" data-length="16"
                    onclick="Pages.passgen.selectLength(this)">16</button>
            <button class="btn btn-secondary btn-sm length-btn" data-length="24"
                    onclick="Pages.passgen.selectLength(this)">24</button>
          </div>
        </div>

        <!-- Character options -->
        <div class="field">
          <label class="label">🔤 الأحرف المسموحة</label>
          <div class="passgen-options">
            <label class="passgen-option">
              <input type="checkbox" id="opt-upper" checked>
              <span>حروف كبيرة <code>A-Z</code></span>
            </label>
            <label class="passgen-option">
              <input type="checkbox" id="opt-lower" checked>
              <span>حروف صغيرة <code>a-z</code></span>
            </label>
            <label class="passgen-option">
              <input type="checkbox" id="opt-nums" checked>
              <span>أرقام <code>0-9</code></span>
            </label>
            <label class="passgen-option">
              <input type="checkbox" id="opt-symbols" checked>
              <span>رموز <code>!@#$...</code></span>
            </label>
          </div>
        </div>

        <button class="btn btn-primary btn-block mt-md" onclick="Pages.passgen.generate()">
          🎲 توليد كلمة سر
        </button>

        <button id="save-btn" class="btn btn-success btn-block mt-sm hidden"
                onclick="Pages.passgen.saveToVault()">
          🔐 حفظ في الخزنة
        </button>
      </div>

      <div class="alert alert-info mt-md">
        💡 كلمات السر المولّدة تستخدم <code>crypto.getRandomValues()</code> - مصدر عشوائي آمن لا يمكن التنبؤ به.
      </div>
    `;

    App.render(html);
  }

  function selectLength(btn) {
    document.querySelectorAll('.length-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (currentPassword) generate();
  }

  function getSelectedLength() {
    const el = document.querySelector('.length-btn.active');
    return el ? parseInt(el.dataset.length) : 12;
  }

  function getCharset() {
    let chars = '';
    if (document.getElementById('opt-upper').checked) chars += CHARS.upper;
    if (document.getElementById('opt-lower').checked) chars += CHARS.lower;
    if (document.getElementById('opt-nums').checked) chars += CHARS.nums;
    if (document.getElementById('opt-symbols').checked) chars += CHARS.symbols;
    return chars;
  }

  function generate() {
    const length = getSelectedLength();
    const charset = getCharset();

    if (charset.length === 0) {
      App.toast('اختر نوع حروف واحد على الأقل', 'warning');
      return;
    }

    // عشوائية آمنة
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);

    let pwd = '';
    for (let i = 0; i < length; i++) {
      pwd += charset[arr[i] % charset.length];
    }

    currentPassword = pwd;
    document.getElementById('passgen-value').textContent = pwd;
    document.getElementById('passgen-value').classList.add('passgen-value-ready');

    showStrength(pwd);
    document.getElementById('save-btn').classList.remove('hidden');
  }

  function showStrength(pwd) {
    const bar = document.getElementById('strength-bar');
    bar.classList.remove('hidden');

    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (pwd.length >= 16) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[a-z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    let level, color, width;
    if (score <= 3)      { level = 'ضعيفة';    color = '#ef4444'; width = '33%'; }
    else if (score <= 5) { level = 'متوسطة';   color = '#f59e0b'; width = '66%'; }
    else                 { level = 'قوية جداً'; color = '#10b981'; width = '100%'; }

    const fill = document.getElementById('strength-fill');
    const label = document.getElementById('strength-label');
    fill.style.background = color;
    fill.style.width = width;
    label.textContent = level;
    label.style.color = color;
  }

  function copyPassword() {
    if (!currentPassword) {
      App.toast('ولّد كلمة سر أولاً', 'warning');
      return;
    }
    App.copyToClipboard(currentPassword);
  }

  async function saveToVault() {
    if (!currentPassword) return;
    // الانتقال للخزنة مع كلمة السر المولّدة
    if (window.Pages.vault) {
      window.Pages.vault.openAddDialog(currentPassword);
    }
  }

  return {
    render, selectLength, generate, copyPassword, saveToVault
  };

})();
