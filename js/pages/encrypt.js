/* ===========================
   Fortify - Encrypt Page
   صفحة اختيار طريقة التشفير
=========================== */

window.Pages = window.Pages || {};

Pages.encrypt = (function() {

  const METHODS = [
    {
      id: 'zero-width',
      number: '01',
      icon: '👻',
      title: 'الأحرف الخفية',
      desc: 'إخفاء الرسالة داخل نص عادي باستخدام أحرف Unicode غير مرئية',
      badges: ['سريع', 'مخفي 100%']
    },
    {
      id: 'symbolic',
      number: '02',
      icon: '𓂀',
      title: 'الترميز الفني',
      desc: 'تحويل الرسالة إلى رموز هيروغليفية أو رياضية أو رونية',
      badges: ['جمالي', 'يتجاوز الفلاتر']
    },
    {
      id: 'homoglyph',
      number: '03',
      icon: '👁️',
      title: 'الأحرف الشبيهة',
      desc: 'استبدال الحروف بأحرف من أبجديات أخرى تبدو متطابقة',
      badges: ['خداع بصري', 'يبدو طبيعي']
    },
    {
      id: 'aes-stego',
      number: '04',
      icon: '🛡️',
      title: 'التشفير المخاباراتي',
      desc: 'AES-256 + كلمة سر + إخفاء داخل نص بريء',
      badges: ['عسكري', 'PBKDF2', 'الأقوى']
    },
    {
      id: 'fusion',
      number: '05',
      icon: '🌟',
      title: 'الدمج الإبداعي',
      desc: 'رموز + خلطة بكلمة سر + إخفاء كامل في 3 طبقات',
      badges: ['متوازن', 'مُوصى به']
    }
  ];

  function render() {
    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <div>
          <h1 class="page-title">🔒 اختر طريقة التشفير</h1>
          <div style="font-size:13px;color:var(--text-secondary)">خمس طرق إبداعية للحماية</div>
        </div>
      </div>

      <div class="methods-grid">
        ${METHODS.map(m => `
          <div class="method-card" data-method="${m.id}" onclick="App.navigate('method','${m.id}')">
            <div class="method-number">${m.number}</div>
            <div class="method-icon">${m.icon}</div>
            <div class="method-title">${m.title}</div>
            <div class="method-desc">${m.desc}</div>
            <div class="method-badges">
              ${m.badges.map(b => `<span class="badge ${b === 'مُوصى به' || b === 'الأقوى' ? 'badge-primary' : ''}">${b}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card mt-lg" style="text-align:center;">
        <div style="font-size:14px;color:var(--text-secondary);line-height:1.8;">
          💡 <b>غير متأكد من الاختيار؟</b><br>
          <button class="btn btn-secondary btn-sm mt-md" onclick="App.navigate('about')">
            ℹ️ تعرّف على الفروقات
          </button>
        </div>
      </div>
    `;

    App.render(html);
  }

  return { render };

})();
