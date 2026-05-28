/* ===========================
   Fortify - App Core
   Router + Utils + State
=========================== */

const App = (function() {
  'use strict';

  // ===== State =====
  const state = {
    currentRoute: 'home',
    currentMethod: null,
    settings: {}
  };

  // ===== Router =====
  const routes = {
    home: () => Pages.home.render(),
    encrypt: () => Pages.encrypt.render(),
    decrypt: () => Pages.decrypt.render(),
    passgen: () => Pages.passgen.render(),
    vault: () => Pages.vault.render(),
    method: (params) => Pages.method.render(params),
    history: () => Pages.history.render(),
    settings: () => Pages.settings.render(),
    about: () => Pages.about.render(),
    scan: () => Pages.scan.render()
  };

  function navigate(route, params) {
    if (!routes[route]) {
      console.error('Unknown route:', route);
      return;
    }
    state.currentRoute = route;
    if (params !== undefined) state.currentMethod = params;

    // Update URL hash
    const hash = params ? `#${route}/${params}` : `#${route}`;
    history.pushState({ route, params }, '', hash);

    // Update active tab
    updateActiveTab(route);

    // Render
    routes[route](params);

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function updateActiveTab(route) {
    document.querySelectorAll('.tabbar-item').forEach(el => {
      el.classList.toggle('active', el.dataset.route === route);
    });
  }

  function handleHash() {
    const hash = window.location.hash.slice(1);
    if (!hash) {
      navigate('home');
      return;
    }
    const [route, params] = hash.split('/');
    if (routes[route]) {
      state.currentRoute = route;
      state.currentMethod = params || null;
      updateActiveTab(route);
      routes[route](params);
    } else {
      navigate('home');
    }
  }

  // ===== Render Helpers =====
  function render(html) {
    const main = document.getElementById('main');
    main.innerHTML = html;
    main.classList.remove('fade-in');
    void main.offsetWidth;  // Force reflow
    main.classList.add('fade-in');
  }

  // ===== Toast =====
  function toast(message, type = 'info', duration = 2500) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;

    if (type === 'success') el.style.background = 'var(--success)';
    else if (type === 'error') el.style.background = 'var(--error)';
    else if (type === 'warning') el.style.background = 'var(--warning)';

    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms';
      setTimeout(() => el.remove(), 200);
    }, duration);
  }

  // ===== Clipboard =====
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast('✅ تم النسخ', 'success');
      return true;
    } catch (e) {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        toast('✅ تم النسخ', 'success');
        return true;
      } catch (e2) {
        toast('❌ فشل النسخ', 'error');
        return false;
      } finally {
        ta.remove();
      }
    }
  }

  // ===== Share =====
  async function shareText(text, title = 'رسالة مُشفّرة') {
    if (navigator.share) {
      try {
        await navigator.share({ text, title });
        return true;
      } catch (e) {
        if (e.name !== 'AbortError') console.error(e);
        return false;
      }
    } else {
      return copyToClipboard(text);
    }
  }

  // ===== Escape HTML =====
  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ===== Format Date =====
  function formatDate(timestamp) {
    const d = new Date(timestamp);
    const now = new Date();
    const diff = now - d;
    const day = 86400000;

    if (diff < 60000) return 'الآن';
    if (diff < 3600000) return `قبل ${Math.floor(diff/60000)} دقيقة`;
    if (diff < day) return `قبل ${Math.floor(diff/3600000)} ساعة`;
    if (diff < day * 7) return `قبل ${Math.floor(diff/day)} يوم`;

    return d.toLocaleDateString('ar', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  }

  // ===== Init =====
  async function init() {
    // Load settings
    state.settings = await Storage.getSettings();

    // Listen to back/forward
    window.addEventListener('popstate', handleHash);

    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      window.deferredInstallPrompt = e;
    });

    // Initial route
    handleHash();

    console.log('🛡️ Fortify initialized');
  }

  // ===== Toggle Password Visibility =====
  function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = '🙈';
      btn.title = 'إخفاء';
    } else {
      input.type = 'password';
      btn.textContent = '👁️';
      btn.title = 'إظهار';
    }
  }

  // Public API
  return {
    navigate,
    render,
    toast,
    copyToClipboard,
    shareText,
    escapeHtml,
    formatDate,
    togglePassword,
    state,
    init
  };

})();

// Bootstrap when ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
