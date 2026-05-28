/* ===========================
   Page: Settings
=========================== */

window.Pages = window.Pages || {};


Pages.settings = (function() {

  async function render() {
    const settings = Storage.getSettings();
    const customCovers = await Storage.getCustomCovers();

    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <h1 class="page-title">⚙️ الإعدادات</h1>
      </div>

      <!-- General -->
      <div class="card">
        <h3 style="font-size:16px;font-weight:700;margin-bottom:12px;">عام</h3>

        <div class="field">
          <label class="label">حفظ تلقائي للتاريخ</label>
          <div style="display:flex;align-items:center;gap:10px;">
            <input type="checkbox" id="autoSave" ${settings.autoSaveHistory ? 'checked' : ''}
                   onchange="Pages.settings.toggleAutoSave(this.checked)">
            <label for="autoSave" style="font-size:14px;color:var(--text-secondary);cursor:pointer;">
              احفظ كل عملية تشفير/فك تشفير (بدون كلمات السر)
            </label>
          </div>
        </div>
      </div>

      <!-- Custom Covers -->
      <div class="card mt-md">
        <h3 style="font-size:16px;font-weight:700;margin-bottom:12px;">
          📜 نصوصي المخصصة
        </h3>
        <p class="text-sm text-secondary" style="margin-bottom:12px;">
          أضف نصوص غلاف خاصة بك تظهر في القوائم تلقائياً
        </p>

        <div id="cover-form" style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
          <input type="text" id="cover-title" class="input" placeholder="عنوان مختصر (مثلاً: ترحيب)">
          <textarea id="cover-text" class="textarea" placeholder="النص الكامل..."></textarea>
          <button class="btn btn-primary btn-sm" onclick="Pages.settings.addCover()">
            ➕ إضافة
          </button>
        </div>

        <div id="covers-list">
          ${customCovers.length === 0
            ? '<div class="text-secondary text-sm text-center" style="padding:20px;">لا توجد نصوص مخصصة بعد</div>'
            : customCovers.map(c => renderCover(c)).join('')
          }
        </div>
      </div>

      <!-- Backup -->
      <div class="card mt-md">
        <h3 style="font-size:16px;font-weight:700;margin-bottom:12px;">
          💾 النسخ الاحتياطي
        </h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="Pages.settings.exportBackup()">
            📤 تصدير الإعدادات
          </button>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
            📥 استيراد
            <input type="file" accept=".json" style="display:none;"
                   onchange="Pages.settings.importBackup(event)">
          </label>
        </div>
      </div>

      <!-- Install PWA -->
      <div class="card mt-md" id="install-card" style="display:none;">
        <h3 style="font-size:16px;font-weight:700;margin-bottom:8px;">
          📱 تثبيت كتطبيق
        </h3>
        <p class="text-sm text-secondary" style="margin-bottom:12px;">
          ثبّت Fortify على جهازك للاستخدام بدون متصفح
        </p>
        <button class="btn btn-primary btn-sm" onclick="Pages.settings.install()">
          ⬇️ تثبيت الآن
        </button>
      </div>

      <!-- Danger Zone -->
      <div class="card mt-md" style="border-color:var(--error-light)">
        <h3 style="font-size:16px;font-weight:700;margin-bottom:12px;color:var(--error)">
          منطقة الحذف
        </h3>
        <button class="btn btn-secondary btn-sm" onclick="Pages.settings.resetAll()" style="color:var(--error)">
          🗑️ مسح كل البيانات
        </button>
      </div>
    `;

    App.render(html);

    // Check if PWA installable
    if (window.deferredInstallPrompt) {
      document.getElementById('install-card').style.display = 'block';
    }
  }

  function renderCover(c) {
    return `
      <div style="padding:10px;background:var(--bg-secondary);border-radius:8px;margin-bottom:8px;">
        <div style="font-weight:600;margin-bottom:4px;">${App.escapeHtml(c.title)}</div>
        <div class="text-sm text-secondary" style="margin-bottom:8px;">${App.escapeHtml(c.text)}</div>
        <button class="btn btn-secondary btn-sm" onclick="Pages.settings.deleteCover(${c.id})" style="color:var(--error)">
          🗑️ حذف
        </button>
      </div>
    `;
  }

  function toggleAutoSave(value) {
    Storage.updateSetting('autoSaveHistory', value);
    App.toast(value ? 'الحفظ التلقائي مفعّل' : 'الحفظ التلقائي معطّل', 'success');
  }

  async function addCover() {
    const title = document.getElementById('cover-title').value.trim();
    const text = document.getElementById('cover-text').value.trim();
    if (!title || !text) {
      App.toast('العنوان والنص مطلوبان', 'warning');
      return;
    }
    await Storage.addCustomCover({ title, text });
    App.toast('تمت الإضافة', 'success');
    render();
  }

  async function deleteCover(id) {
    if (!confirm('حذف هذا النص؟')) return;
    await Storage.deleteCustomCover(id);
    App.toast('تم الحذف', 'success');
    render();
  }

  async function exportBackup() {
    const data = await Storage.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fortify-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    App.toast('تم التصدير', 'success');
  }

  function importBackup(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        await Storage.importData(data);
        App.toast('تم الاستيراد بنجاح', 'success');
        render();
      } catch(err) {
        App.toast('فشل الاستيراد: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  }

  async function install() {
    if (window.deferredInstallPrompt) {
      window.deferredInstallPrompt.prompt();
      const { outcome } = await window.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        App.toast('تم التثبيت!', 'success');
      }
      window.deferredInstallPrompt = null;
    }
  }

  async function resetAll() {
    if (!confirm('⚠️ هذا سيمسح كل شيء: التاريخ، النصوص المخصصة، الإعدادات. هل أنت متأكد؟')) return;
    if (!confirm('⚠️ تأكيد أخير - لا يمكن التراجع!')) return;

    await Storage.clearHistory();
    const covers = await Storage.getCustomCovers();
    for (const c of covers) await Storage.deleteCustomCover(c.id);
    localStorage.clear();

    App.toast('تم مسح كل البيانات', 'success');
    setTimeout(() => App.navigate('home'), 1000);
  }

  return {
    render, toggleAutoSave, addCover, deleteCover,
    exportBackup, importBackup, install, resetAll
  };

})();
