/* ===========================
   Fortify - Vault Page
   خزنة كلمات السر المُشفّرة
=========================== */

window.Pages = window.Pages || {};

Pages.vault = (function() {

  let cachedEntries = [];      // الإدخالات المفكوكة
  let searchTerm = '';
  let pendingNewPassword = null;  // كلمة سر من passgen تنتظر الحفظ

  function render() {
    // 1. الخزنة غير موجودة → شاشة الإنشاء
    if (!VaultCrypto.vaultExists()) {
      renderSetup();
      return;
    }

    // 2. الخزنة مقفلة → شاشة فتح القفل
    if (!VaultCrypto.isUnlocked()) {
      renderLockScreen();
      return;
    }

    // 3. الخزنة مفتوحة → عرض القائمة
    renderVaultList();
  }

  // ===== شاشة الإعداد الأولي =====
  function renderSetup() {
    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <h1 class="page-title">🔐 إعداد الخزنة</h1>
      </div>

      <div class="card">
        <div style="text-align:center;padding:20px 0;">
          <div style="font-size:48px;margin-bottom:12px;">🔐</div>
          <h2 style="font-size:18px;font-weight:700;margin-bottom:8px;">أنشئ خزنة كلمات السر</h2>
          <p class="text-sm text-secondary" style="line-height:1.7;">
            ضع كلمة سر رئيسية (master password) ستحمي بها كل بياناتك<br>
            <b style="color:var(--error)">⚠️ إذا نسيتها، البيانات تضيع نهائياً</b>
          </p>
        </div>

        <div class="alert alert-warning">
          🔒 كلمة السر هذه تُستخدم لتشفير كل البيانات بـ AES-256.
          هي لا تُحفظ في أي مكان - فقط أنت تعرفها.
        </div>

        <div class="field mt-md">
          <label class="label">كلمة السر الرئيسية (8 أحرف على الأقل)</label>
          <div class="pwd-wrap">
            <input type="password" id="master-pwd" class="input"
                   placeholder="اختر كلمة سر قوية تتذكرها">
            <button type="button" class="pwd-toggle"
                    onclick="App.togglePassword('master-pwd', this)" title="إظهار">👁️</button>
          </div>
        </div>

        <div class="field">
          <label class="label">تأكيد كلمة السر</label>
          <div class="pwd-wrap">
            <input type="password" id="master-pwd-confirm" class="input"
                   placeholder="أعد كتابة نفس كلمة السر">
            <button type="button" class="pwd-toggle"
                    onclick="App.togglePassword('master-pwd-confirm', this)" title="إظهار">👁️</button>
          </div>
        </div>

        <button class="btn btn-primary btn-block" onclick="Pages.vault.doSetup()">
          🔐 إنشاء الخزنة
        </button>
      </div>
    `;
    App.render(html);
  }

  async function doSetup() {
    const pwd = document.getElementById('master-pwd').value;
    const confirm = document.getElementById('master-pwd-confirm').value;

    if (pwd.length < 8) {
      App.toast('كلمة السر يجب أن تكون 8 أحرف على الأقل', 'warning');
      return;
    }
    if (pwd !== confirm) {
      App.toast('كلمتا السر غير متطابقتين', 'warning');
      return;
    }

    try {
      await VaultCrypto.initVault(pwd);
      App.toast('✅ تم إنشاء الخزنة', 'success');
      cachedEntries = [];
      render();
    } catch(e) {
      App.toast('فشل: ' + e.message, 'error');
    }
  }

  // ===== شاشة فك القفل =====
  function renderLockScreen() {
    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <h1 class="page-title">🔓 فتح الخزنة</h1>
      </div>

      <div class="card">
        <div style="text-align:center;padding:20px 0;">
          <div style="font-size:48px;margin-bottom:12px;">🔒</div>
          <h2 style="font-size:18px;font-weight:700;">الخزنة مقفلة</h2>
        </div>

        <div class="field mt-md">
          <label class="label">كلمة السر الرئيسية</label>
          <div class="pwd-wrap">
            <input type="password" id="unlock-pwd" class="input"
                   placeholder="أدخل كلمة السر"
                   onkeydown="if(event.key==='Enter')Pages.vault.doUnlock()">
            <button type="button" class="pwd-toggle"
                    onclick="App.togglePassword('unlock-pwd', this)" title="إظهار">👁️</button>
          </div>
        </div>

        <button class="btn btn-primary btn-block" onclick="Pages.vault.doUnlock()">
          🔓 فتح
        </button>

        <div class="text-center mt-md">
          <button class="btn btn-secondary btn-sm" onclick="Pages.vault.confirmReset()"
                  style="color:var(--error);">
            🗑️ نسيت كلمة السر؟ (مسح الخزنة)
          </button>
        </div>
      </div>
    `;
    App.render(html);
    setTimeout(() => {
      const el = document.getElementById('unlock-pwd');
      if (el) el.focus();
    }, 100);
  }

  async function doUnlock() {
    const pwd = document.getElementById('unlock-pwd').value;
    if (!pwd) {
      App.toast('أدخل كلمة السر', 'warning');
      return;
    }

    try {
      await VaultCrypto.unlock(pwd);
      App.toast('✅ تم الفتح', 'success');
      await loadEntries();
      render();
    } catch(e) {
      App.toast('❌ ' + e.message, 'error');
    }
  }

  function confirmReset() {
    if (!confirm('⚠️ هذا سيمسح كل كلمات السر المحفوظة نهائياً. هل أنت متأكد؟')) return;
    if (!confirm('⚠️ تأكيد أخير - لا يمكن التراجع!')) return;

    VaultCrypto.resetVault();
    Storage.vaultClearAll();
    App.toast('تم مسح الخزنة', 'success');
    render();
  }

  // ===== تحميل وفك تشفير الإدخالات =====
  async function loadEntries() {
    const raw = await Storage.vaultGetEntries();
    cachedEntries = [];
    for (const entry of raw) {
      try {
        const json = await VaultCrypto.decryptEntry({ iv: entry.iv, ct: entry.ct });
        const data = JSON.parse(json);
        cachedEntries.push({ id: entry.id, ...data, createdAt: entry.createdAt });
      } catch(e) {
        console.error('Decrypt entry failed:', e);
      }
    }
    cachedEntries.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  // ===== شاشة قائمة الإدخالات =====
  function renderVaultList() {
    const filtered = filterEntries();

    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <div style="flex:1;">
          <h1 class="page-title">🔐 خزنة كلمات السر</h1>
          <div style="font-size:13px;color:var(--text-secondary)">${cachedEntries.length} حساب محفوظ</div>
        </div>
        <button class="icon-btn" onclick="Pages.vault.lockNow()" title="قفل">🔒</button>
      </div>

      <!-- Search + Add -->
      <div style="display:flex;gap:8px;margin-bottom:16px;">
        <input type="text" id="vault-search" class="input" placeholder="🔍 بحث..."
               value="${App.escapeHtml(searchTerm)}"
               oninput="Pages.vault.onSearch(this.value)">
        <button class="btn btn-primary" onclick="Pages.vault.openAddDialog()">
          ➕ إضافة
        </button>
      </div>

      <!-- Entries -->
      ${filtered.length === 0 ? renderEmpty() : `
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${filtered.map(e => renderEntry(e)).join('')}
        </div>
      `}

      <div class="alert alert-info mt-lg">
        🔐 كل البيانات مُشفّرة بـ AES-256-GCM ومحفوظة محلياً فقط.
        تُغلق الخزنة تلقائياً عند إغلاق التطبيق.
      </div>
    `;

    App.render(html);
  }

  function filterEntries() {
    if (!searchTerm) return cachedEntries;
    const s = searchTerm.toLowerCase();
    return cachedEntries.filter(e =>
      (e.site || '').toLowerCase().includes(s) ||
      (e.username || '').toLowerCase().includes(s) ||
      (e.notes || '').toLowerCase().includes(s)
    );
  }

  function onSearch(value) {
    searchTerm = value;
    const list = document.querySelector('.main');
    // إعادة رسم القائمة فقط (دون إعادة رسم الصفحة كلها)
    renderVaultList();
    setTimeout(() => {
      const el = document.getElementById('vault-search');
      if (el) { el.focus(); el.setSelectionRange(value.length, value.length); }
    }, 0);
  }

  function renderEmpty() {
    return `
      <div class="card text-center" style="padding:40px 20px;">
        <div style="font-size:48px;margin-bottom:12px;opacity:0.5;">🗄️</div>
        <div style="font-size:16px;font-weight:600;margin-bottom:6px;">
          ${searchTerm ? 'لا توجد نتائج' : 'الخزنة فارغة'}
        </div>
        <div class="text-secondary text-sm" style="line-height:1.7;">
          ${searchTerm
            ? 'جرّب كلمة بحث أخرى'
            : 'أضف أول كلمة سر بالضغط على زر "إضافة" أعلاه<br>أو استخدم مولّد كلمات السر'}
        </div>
      </div>
    `;
  }

  function renderEntry(e) {
    const icon = getSiteIcon(e.site);
    return `
      <div class="vault-entry">
        <div class="vault-entry-header">
          <div class="vault-entry-icon">${icon}</div>
          <div class="vault-entry-info">
            <div class="vault-entry-site">${App.escapeHtml(e.site || 'بدون اسم')}</div>
            <div class="vault-entry-user">${App.escapeHtml(e.username || '-')}</div>
          </div>
        </div>

        <div class="vault-entry-pwd" id="pwd-${e.id}" data-visible="false">
          <div class="vault-pwd-text">••••••••••</div>
          <div style="display:flex;gap:4px;">
            <button class="icon-btn" onclick="Pages.vault.togglePwd(${e.id})" title="عرض">👁️</button>
            <button class="icon-btn" onclick="Pages.vault.copyPwd(${e.id})" title="نسخ">📋</button>
          </div>
        </div>

        ${e.notes ? `<div class="vault-entry-notes">📝 ${App.escapeHtml(e.notes)}</div>` : ''}

        <div class="vault-entry-actions">
          <button class="btn btn-secondary btn-sm" onclick="Pages.vault.editEntry(${e.id})">
            ✏️ تعديل
          </button>
          <button class="btn btn-secondary btn-sm" onclick="Pages.vault.deleteEntry(${e.id})"
                  style="color:var(--error);">
            🗑️ حذف
          </button>
        </div>
      </div>
    `;
  }

  function getSiteIcon(site) {
    if (!site) return '🌐';
    const s = site.toLowerCase();
    if (s.includes('face')) return '📘';
    if (s.includes('insta')) return '📷';
    if (s.includes('twit') || s.includes('x.com')) return '🐦';
    if (s.includes('whats')) return '💬';
    if (s.includes('teleg')) return '✈️';
    if (s.includes('gmail') || s.includes('google')) return '📧';
    if (s.includes('apple') || s.includes('icloud')) return '🍎';
    if (s.includes('microsoft') || s.includes('outlook')) return '🪟';
    if (s.includes('amazon')) return '📦';
    if (s.includes('youtube')) return '▶️';
    if (s.includes('linkedin')) return '💼';
    if (s.includes('github')) return '💻';
    if (s.includes('bank') || s.includes('بنك')) return '🏦';
    return '🌐';
  }

  function togglePwd(id) {
    const el = document.getElementById(`pwd-${id}`);
    const entry = cachedEntries.find(e => e.id === id);
    if (!el || !entry) return;

    const visible = el.dataset.visible === 'true';
    const textEl = el.querySelector('.vault-pwd-text');
    if (visible) {
      textEl.textContent = '••••••••••';
      textEl.style.fontFamily = '';
      el.dataset.visible = 'false';
    } else {
      textEl.textContent = entry.password || '';
      textEl.style.fontFamily = 'var(--font-mono)';
      el.dataset.visible = 'true';
    }
  }

  function copyPwd(id) {
    const entry = cachedEntries.find(e => e.id === id);
    if (entry && entry.password) App.copyToClipboard(entry.password);
  }

  // ===== إضافة/تعديل =====
  function openAddDialog(prefillPassword) {
    pendingNewPassword = prefillPassword || null;

    // إذا الخزنة غير مُهيّأة، نوجّه للإعداد أولاً
    if (!VaultCrypto.vaultExists()) {
      App.toast('أنشئ الخزنة أولاً', 'info');
      App.navigate('vault');
      return;
    }
    if (!VaultCrypto.isUnlocked()) {
      App.toast('افتح الخزنة أولاً', 'info');
      App.navigate('vault');
      return;
    }

    renderEditForm(null);
  }

  function editEntry(id) {
    const entry = cachedEntries.find(e => e.id === id);
    if (entry) renderEditForm(entry);
  }

  function renderEditForm(entry) {
    const isEdit = !!entry;
    const data = entry || {
      site: '',
      username: '',
      password: pendingNewPassword || '',
      notes: ''
    };

    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="Pages.vault.cancelEdit()">→</button>
        <h1 class="page-title">${isEdit ? '✏️ تعديل' : '➕ حساب جديد'}</h1>
      </div>

      <div class="card">
        <div class="field">
          <label class="label">🌐 اسم الموقع <span style="color:var(--error)">*</span></label>
          <input type="text" id="edit-site" class="input"
                 placeholder="مثلاً: Facebook، Gmail"
                 value="${App.escapeHtml(data.site)}">
        </div>

        <div class="field">
          <label class="label">👤 اسم المستخدم / الإيميل</label>
          <input type="text" id="edit-username" class="input"
                 placeholder="username أو email"
                 value="${App.escapeHtml(data.username)}">
        </div>

        <div class="field">
          <label class="label">🔑 كلمة السر <span style="color:var(--error)">*</span></label>
          <div style="display:flex;gap:8px;">
            <input type="text" id="edit-password" class="input"
                   placeholder="كلمة السر"
                   value="${App.escapeHtml(data.password)}"
                   style="font-family:var(--font-mono);">
            <button class="btn btn-secondary btn-sm" onclick="Pages.vault.generateForEdit()" title="توليد">
              🎲
            </button>
          </div>
        </div>

        <div class="field">
          <label class="label">📝 ملاحظات (اختياري)</label>
          <textarea id="edit-notes" class="textarea"
                    placeholder="أي ملاحظات إضافية...">${App.escapeHtml(data.notes)}</textarea>
        </div>

        <div style="display:flex;gap:8px;">
          <button class="btn btn-primary" style="flex:1;"
                  onclick="Pages.vault.saveEntry(${isEdit ? entry.id : 'null'})">
            💾 حفظ
          </button>
          <button class="btn btn-secondary" onclick="Pages.vault.cancelEdit()">
            إلغاء
          </button>
        </div>
      </div>
    `;
    App.render(html);
    setTimeout(() => {
      const el = document.getElementById('edit-site');
      if (el && !data.site) el.focus();
    }, 100);
  }

  function generateForEdit() {
    // توليد كلمة سر سريع لحقل التعديل
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    const arr = new Uint32Array(16);
    crypto.getRandomValues(arr);
    let pwd = '';
    for (let i = 0; i < 16; i++) pwd += charset[arr[i] % charset.length];
    document.getElementById('edit-password').value = pwd;
    App.toast('تم توليد كلمة سر', 'success');
  }

  async function saveEntry(id) {
    const site = document.getElementById('edit-site').value.trim();
    const username = document.getElementById('edit-username').value.trim();
    const password = document.getElementById('edit-password').value;
    const notes = document.getElementById('edit-notes').value.trim();

    if (!site) { App.toast('اسم الموقع مطلوب', 'warning'); return; }
    if (!password) { App.toast('كلمة السر مطلوبة', 'warning'); return; }

    const data = { site, username, password, notes };
    const json = JSON.stringify(data);

    try {
      const encrypted = await VaultCrypto.encryptEntry(json);

      if (id) {
        // تعديل
        await Storage.vaultUpdateEntry(id, encrypted);
      } else {
        // إضافة
        await Storage.vaultAddEntry(encrypted);
      }

      App.toast('✅ تم الحفظ', 'success');
      pendingNewPassword = null;
      await loadEntries();
      render();
    } catch(e) {
      App.toast('فشل الحفظ: ' + e.message, 'error');
    }
  }

  function cancelEdit() {
    pendingNewPassword = null;
    render();
  }

  async function deleteEntry(id) {
    const entry = cachedEntries.find(e => e.id === id);
    if (!entry) return;
    if (!confirm(`حذف "${entry.site}" نهائياً؟`)) return;

    await Storage.vaultDeleteEntry(id);
    App.toast('تم الحذف', 'success');
    await loadEntries();
    render();
  }

  function lockNow() {
    VaultCrypto.lock();
    cachedEntries = [];
    App.toast('🔒 تم قفل الخزنة', 'info');
    render();
  }

  return {
    render,
    doSetup,
    doUnlock,
    confirmReset,
    onSearch,
    togglePwd,
    copyPwd,
    openAddDialog,
    editEntry,
    generateForEdit,
    saveEntry,
    cancelEdit,
    deleteEntry,
    lockNow
  };

})();
