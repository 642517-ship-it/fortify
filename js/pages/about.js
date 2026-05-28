/* ===========================
   Page: About
=========================== */

window.Pages = window.Pages || {};


Pages.about = (function() {

  function render() {
    const html = `
      <div class="page-header fade-in">
        <button class="back-btn" onclick="App.navigate('home')">→</button>
        <h1 class="page-title">ℹ️ حول Fortify</h1>
      </div>

      <div class="card text-center" style="padding:32px 20px;">
        <div style="font-size:48px;margin-bottom:12px;">🛡️</div>
        <div style="font-size:24px;font-weight:800;margin-bottom:8px;background:var(--accent-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
          Fortify
        </div>
        <div class="text-secondary" style="font-size:14px;line-height:1.7;">
          تطبيق تشفير الرسائل بخمس طرق إبداعية<br>
          آمن · مجاني · يعمل بدون إنترنت
        </div>
      </div>

      <div class="card mt-md">
        <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">
          🎯 لماذا Fortify؟
        </h3>
        <div class="text-sm" style="line-height:1.9;color:var(--text-secondary)">
          • <b style="color:var(--text-primary)">خصوصية كاملة:</b> كل التشفير يحدث على جهازك. لا خوادم، لا تتبع، لا حسابات.<br>
          • <b style="color:var(--text-primary)">مفتوح ومجاني:</b> بدون اشتراكات أو إعلانات.<br>
          • <b style="color:var(--text-primary)">يعمل أوفلاين:</b> بعد التحميل الأول، لا حاجة لإنترنت.<br>
          • <b style="color:var(--text-primary)">متعدد اللغات:</b> يدعم العربية، العبرية، والإنجليزية.
        </div>
      </div>

      <div class="card mt-md">
        <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">
          📚 الطرق الخمس
        </h3>
        ${renderMethod('01', '👻', 'الأحرف الخفية',
          'تخفي الرسالة داخل نص عادي باستخدام أحرف Unicode غير مرئية. النص المُشفّر يبدو كنص بريء تماماً.',
          'الإخفاء السريع، الرسائل القصيرة')}
        ${renderMethod('02', '𓂀', 'الترميز الفني',
          'تحويل كل حرف إلى رمز هيروغليفي أو رياضي أو روني. النتيجة تبدو كنقش فني.',
          'تجاوز فلاتر الكلمات، الرسائل الإبداعية')}
        ${renderMethod('03', '👁️', 'الأحرف الشبيهة',
          'استبدال الحروف بأحرف من أبجديات أخرى تبدو متطابقة. للعين نص عادي، للخوارزمية نص جديد.',
          'تجاوز الفلاتر دون لفت الانتباه')}
        ${renderMethod('04', '🛡️', 'التشفير المخاباراتي',
          'AES-256-GCM (تشفير عسكري) + PBKDF2 (100k iterations) + إخفاء كامل. أعلى مستوى أمان.',
          'الرسائل الحساسة جداً، الأمان المطلق')}
        ${renderMethod('05', '🌟', 'الدمج الإبداعي',
          'رموز + خلطة بكلمة سر + إخفاء. ثلاث طبقات متوازنة بأقل حجم وأسرع أداء.',
          'الاستخدام اليومي، الخيار الأفضل')}
      </div>

      <div class="card mt-md">
        <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">
          ⚠️ تحذيرات مهمة
        </h3>
        <div class="text-sm" style="line-height:1.9;color:var(--text-secondary)">
          • بعض المنصات (WhatsApp، Telegram، Discord) قد تُزيل الأحرف الخفية تلقائياً<br>
          • للطرق التي تستخدم كلمة سر: لا يوجد "نسيت كلمة السر" - الرسالة تضيع للأبد<br>
          • لا تستخدم هذا التطبيق للأنشطة غير القانونية<br>
          • المنصات الأكثر موثوقية: Facebook Messenger، Gmail، SMS، Telegram (للنصوص)
        </div>
      </div>

      <div class="card mt-md" style="background:linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);border-color:#fbbf24">
        <h3 style="font-size:17px;font-weight:700;margin-bottom:8px;">
          ❤️ ادعم المشروع
        </h3>
        <p class="text-sm" style="line-height:1.7;color:#78350f;margin-bottom:12px;">
          Fortify مجاني بالكامل. إذا أعجبك التطبيق وتريد دعم تطويره:
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn btn-primary btn-sm" href="#" onclick="App.toast('قريباً','info');return false;">
            ☕ ادعمنا
          </a>
          <a class="btn btn-secondary btn-sm" href="#" onclick="App.toast('قريباً','info');return false;">
            ⭐ تقييم
          </a>
        </div>
      </div>

      <div class="text-center text-sm text-secondary mt-lg" style="padding:20px;">
        Fortify v1.0 · صُنع بحب 🇵🇸<br>
        <a href="#" onclick="App.toast('قريباً','info');return false;">سياسة الخصوصية</a> ·
        <a href="#" onclick="App.toast('قريباً','info');return false;">شروط الاستخدام</a>
      </div>
    `;

    App.render(html);
  }

  function renderMethod(num, icon, title, desc, useCase) {
    return `
      <div style="padding:12px 0;border-bottom:1px solid var(--border);">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
          <span style="font-size:18px;">${icon}</span>
          <span style="font-weight:700;">${title}</span>
          <span class="badge">${num}</span>
        </div>
        <div class="text-sm text-secondary" style="line-height:1.7;margin-bottom:4px;">
          ${desc}
        </div>
        <div style="font-size:12px;color:var(--accent);">
          💡 الاستخدام الأمثل: ${useCase}
        </div>
      </div>
    `;
  }

  return { render };

})();
