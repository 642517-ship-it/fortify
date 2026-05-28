/* ===========================
   Fortify - Home Page (v2)
   3 بطاقات كبيرة: تشفير / فك / مولّد
=========================== */

window.Pages = window.Pages || {};

Pages.home = (function() {

  const ACTIONS = [
    {
      id: 'encrypt',
      icon: '🔒',
      title: 'تشفير رسالة',
      desc: 'حصّن رسالتك بإحدى الطرق الخمس الإبداعية',
      color: 'encrypt',
      route: 'encrypt'
    },
    {
      id: 'decrypt',
      icon: '🔓',
      title: 'فك تشفير',
      desc: 'الصق النص المُشفّر والتطبيق يكشف الرسالة تلقائياً',
      color: 'decrypt',
      route: 'decrypt'
    },
    {
      id: 'passgen',
      icon: '🔑',
      title: 'مولّد كلمات السر',
      desc: 'أنشئ كلمات سر قوية واحفظها في خزنة مُشفّرة',
      color: 'passgen',
      route: 'passgen'
    }
  ];

  function render() {
    const html = `
      <section class="hero fade-in">
        <h1 class="hero-title">🛡️ Fortify</h1>
        <p class="hero-subtitle">
          حصّن رسائلك وحماياتك الرقمية<br>
          آمن · مجاني · يعمل بدون إنترنت
        </p>
      </section>

      <div class="actions-grid">
        ${ACTIONS.map(a => `
          <div class="action-card action-${a.color}" onclick="App.navigate('${a.route}')">
            <div class="action-icon">${a.icon}</div>
            <div class="action-content">
              <div class="action-title">${a.title}</div>
              <div class="action-desc">${a.desc}</div>
            </div>
            <div class="action-arrow">←</div>
          </div>
        `).join('')}
      </div>

      <div class="card mt-lg" style="text-align:center;background:linear-gradient(135deg,#f0f9ff 0%,#eef2ff 100%);border-color:#c7d2fe;">
        <div style="font-size:14px;color:var(--text-secondary);line-height:1.8;">
          🔐 <b>خصوصيتك أولوية:</b> كل العمليات تتم على جهازك<br>
          لا خوادم، لا تتبع، لا حسابات
        </div>
      </div>
    `;

    App.render(html);
  }

  return { render };

})();
