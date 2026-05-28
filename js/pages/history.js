/* ===========================
   Page: History
=========================== */

window.Pages = window.Pages || {};


Pages.history = (function() {

  const METHOD_LABELS = {
    'zero-width': '👻 الأحرف الخفية',
    'symbolic': '𓂀 الترميز الفني',
    'homoglyph': '👁️ الأحرف الشبيهة',
    'aes-stego': '🛡️ المخاباراتي',
    'fusion': '🌟 الدمج الإبداعي'
  };

  async function render() {
    const items = await Storage.getHistory(100);

    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <div>
          <h1 class="page-title">📜 تاريخ الرسائل</h1>
          <div style="font-size:13px;color:var(--text-secondary)">${items.length} عنصر</div>
        </div>
      </div>

      ${items.length === 0 ? renderEmpty() : renderList(items)}
    `;

    App.render(html);
  }

  function renderEmpty() {
    return `
      <div class="card text-center" style="padding:48px 20px;">
        <div style="font-size:48px;margin-bottom:16px;opacity:0.5;">📭</div>
        <div style="font-size:17px;font-weight:600;margin-bottom:8px;">لا يوجد سجل بعد</div>
        <div style="color:var(--text-secondary);font-size:14px;line-height:1.7;">
          ستظهر هنا الرسائل التي تُشفّرها أو تفك تشفيرها<br>
          (لا تُحفظ كلمات السر أبداً)
        </div>
        <button class="btn btn-primary mt-lg" onclick="App.navigate('home')">
          ابدأ التشفير →
        </button>
      </div>
    `;
  }

  function renderList(items) {
    return `
      <div class="alert alert-info">
        💡 الرسائل محفوظة محلياً على جهازك فقط. كلمات السر لا تُحفظ.
      </div>

      <div style="display:flex;gap:8px;margin-bottom:16px;">
        <button class="btn btn-secondary btn-sm" onclick="Pages.history.exportAll()">
          📤 تصدير الكل
        </button>
        <button class="btn btn-secondary btn-sm" onclick="Pages.history.clearAll()" style="color:var(--error)">
          🗑️ مسح الكل
        </button>
      </div>

      <div style="display:flex;flex-direction:column;gap:12px;">
        ${items.map(item => renderItem(item)).join('')}
      </div>
    `;
  }

  function renderItem(item) {
    const isEncrypt = item.operation === 'encrypt';
    const opIcon = isEncrypt ? '🔒' : '🔓';
    const opLabel = isEncrypt ? 'تشفير' : 'فك تشفير';
    const methodLabel = METHOD_LABELS[item.method] || item.method;
    const preview = item.input.length > 60
      ? item.input.substring(0, 60) + '...'
      : item.input;

    return `
      <div class="card" style="padding:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="font-size:13px;font-weight:600;">
            ${opIcon} ${opLabel} · ${methodLabel}
          </div>
          <div style="font-size:11px;color:var(--text-tertiary);">
            ${App.formatDate(item.timestamp)}
          </div>
        </div>
        <div style="font-size:13px;color:var(--text-secondary);margin-bottom:8px;line-height:1.6;">
          ${App.escapeHtml(preview)}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="Pages.history.copyOutput(${item.id})">
            📋 نسخ الناتج
          </button>
          <button class="btn btn-secondary btn-sm" onclick="Pages.history.viewItem(${item.id})">
            👁️ عرض
          </button>
          <button class="btn btn-secondary btn-sm" onclick="Pages.history.deleteItem(${item.id})" style="color:var(--error)">
            🗑️
          </button>
        </div>
      </div>
    `;
  }

  let currentItems = [];

  async function copyOutput(id) {
    const items = await Storage.getHistory(100);
    const item = items.find(i => i.id === id);
    if (item) App.copyToClipboard(item.output);
  }

  async function viewItem(id) {
    const items = await Storage.getHistory(100);
    const item = items.find(i => i.id === id);
    if (!item) return;

    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('history')">→</button>
        <h1 class="page-title">عرض العنصر</h1>
      </div>

      <div class="card">
        <div class="text-sm text-secondary">
          ${App.formatDate(item.timestamp)} · ${METHOD_LABELS[item.method] || item.method}
        </div>

        <div class="field mt-md">
          <label class="label">📥 المُدخل:</label>
          <textarea class="textarea" readonly>${App.escapeHtml(item.input)}</textarea>
        </div>

        <div class="field">
          <label class="label">📤 الناتج:</label>
          <textarea class="textarea" readonly>${App.escapeHtml(item.output)}</textarea>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="App.copyToClipboard(\`${item.output.replace(/`/g,'\\`')}\`)">
            📋 نسخ الناتج
          </button>
        </div>
      </div>
    `;
    App.render(html);
  }

  async function deleteItem(id) {
    if (!confirm('حذف هذا العنصر نهائياً؟')) return;
    await Storage.deleteHistory(id);
    App.toast('تم الحذف', 'success');
    render();
  }

  async function clearAll() {
    if (!confirm('⚠️ حذف كل السجل نهائياً؟ لا يمكن التراجع.')) return;
    await Storage.clearHistory();
    App.toast('تم مسح السجل', 'success');
    render();
  }

  async function exportAll() {
    const items = await Storage.getHistory(1000);
    const json = JSON.stringify(items, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fortify-history-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    App.toast('تم التصدير', 'success');
  }

  return { render, copyOutput, viewItem, deleteItem, clearAll, exportAll };

})();
