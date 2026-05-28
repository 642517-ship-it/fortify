/* ===========================
   Cipher 5: Fusion
   رمزي + خلطة بكلمة سر + إخفاء
=========================== */

const Fusion = (function() {

  // إعادة استخدام قواميس Symbolic عبر مراجعة الرموز الأصلية
  // نُعرّف القواميس مباشرة هنا لأن Symbolic يحتفظ بها داخلياً
  const AR_HIERO = {'ا':'𓂀','أ':'𓂁','إ':'𓂂','آ':'𓂃','ء':'𓂄','ب':'𓃀','ت':'𓃁','ث':'𓃂','ج':'𓃃','ح':'𓃄','خ':'𓃅','د':'𓃆','ذ':'𓃇','ر':'𓃈','ز':'𓃉','س':'𓃊','ش':'𓃋','ص':'𓃌','ض':'𓃍','ط':'𓃎','ظ':'𓃏','ع':'𓃐','غ':'𓃑','ف':'𓃒','ق':'𓃓','ك':'𓃔','ل':'𓃕','م':'𓃖','ن':'𓃗','ه':'𓃘','و':'𓃙','ي':'𓃚','ى':'𓃛','ة':'𓃜','ؤ':'𓃝','ئ':'𓃞','ـ':'𓃠'};
  const EN_HIERO = {'a':'𓄀','b':'𓄁','c':'𓄂','d':'𓄃','e':'𓄄','f':'𓄅','g':'𓄆','h':'𓄇','i':'𓄈','j':'𓄉','k':'𓄊','l':'𓄋','m':'𓄌','n':'𓄍','o':'𓄎','p':'𓄏','q':'𓄐','r':'𓄑','s':'𓄒','t':'𓄓','u':'𓄔','v':'𓄕','w':'𓄖','x':'𓄗','y':'𓄘','z':'𓄙','A':'𓅀','B':'𓅁','C':'𓅂','D':'𓅃','E':'𓅄','F':'𓅅','G':'𓅆','H':'𓅇','I':'𓅈','J':'𓅉','K':'𓅊','L':'𓅋','M':'𓅌','N':'𓅍','O':'𓅎','P':'𓅏','Q':'𓅐','R':'𓅑','S':'𓅒','T':'𓅓','U':'𓅔','V':'𓅕','W':'𓅖','X':'𓅗','Y':'𓅘','Z':'𓅙'};
  const HE_HIERO = {'א':'𓆀','ב':'𓆁','ג':'𓆂','ד':'𓆃','ה':'𓆄','ו':'𓆅','ז':'𓆆','ח':'𓆇','ט':'𓆈','י':'𓆉','כ':'𓆊','ך':'𓆋','ל':'𓆌','מ':'𓆍','ם':'𓆎','נ':'𓆏','ן':'𓆐','ס':'𓆑','ע':'𓆒','פ':'𓆓','ף':'𓆔','צ':'𓆕','ץ':'𓆖','ק':'𓆗','ר':'𓆘','ש':'𓆙','ת':'𓆚'};
  const NUM_HIERO = {'0':'𓏺','1':'𓏻','2':'𓏼','3':'𓏽','4':'𓏾','5':'𓏿','6':'𓐀','7':'𓐁','8':'𓐂','9':'𓐃'};

  const AR_MATH = {'ا':'∀','أ':'∃','إ':'∄','آ':'∅','ء':'∆','ب':'∇','ت':'∈','ث':'∉','ج':'∋','ح':'∌','خ':'∍','د':'∎','ذ':'∏','ر':'∑','ز':'−','س':'∓','ش':'∔','ص':'∕','ض':'∖','ط':'∗','ظ':'∘','ع':'∙','غ':'√','ف':'∝','ق':'∞','ك':'∟','ل':'∠','م':'∡','ن':'∢','ه':'∣','و':'∥','ي':'∧','ى':'∨','ة':'∩','ؤ':'∪','ئ':'∫','ـ':'∮'};
  const EN_MATH = {'a':'⊂','b':'⊃','c':'⊄','d':'⊅','e':'⊆','f':'⊇','g':'⊈','h':'⊉','i':'⊊','j':'⊋','k':'⊌','l':'⊍','m':'⊎','n':'⊏','o':'⊐','p':'⊑','q':'⊒','r':'⊓','s':'⊔','t':'⊕','u':'⊖','v':'⊗','w':'⊘','x':'⊙','y':'⊚','z':'⊛','A':'⊜','B':'⊝','C':'⊞','D':'⊟','E':'⊠','F':'⊡','G':'⊢','H':'⊣','I':'⊤','J':'⊥','K':'⊦','L':'⊧','M':'⊨','N':'⊩','O':'⊪','P':'⊫','Q':'⊬','R':'⊭','S':'⊮','T':'⊯','U':'⊰','V':'⊱','W':'⊲','X':'⊳','Y':'⊴','Z':'⊵'};
  const HE_MATH = {'א':'⋀','ב':'⋁','ג':'⋂','ד':'⋃','ה':'⋄','ו':'⋅','ז':'⋆','ח':'⋇','ט':'⋈','י':'⋉','כ':'⋊','ך':'⋋','ל':'⋌','מ':'⋍','ם':'⋎','נ':'⋏','ן':'⋐','ס':'⋑','ע':'⋒','פ':'⋓','ף':'⋔','צ':'⋕','ץ':'⋖','ק':'⋗','ר':'⋘','ש':'⋙','ת':'⋚'};
  const NUM_MATH = {'0':'⓪','1':'①','2':'②','3':'③','4':'④','5':'⑤','6':'⑥','7':'⑦','8':'⑧','9':'⑨'};

  const AR_RUNIC = {'ا':'ᚠ','أ':'ᚡ','إ':'ᚢ','آ':'ᚣ','ء':'ᚤ','ب':'ᚥ','ت':'ᚦ','ث':'ᚧ','ج':'ᚨ','ح':'ᚩ','خ':'ᚪ','د':'ᚫ','ذ':'ᚬ','ر':'ᚭ','ز':'ᚮ','س':'ᚯ','ش':'ᚰ','ص':'ᚱ','ض':'ᚲ','ط':'ᚳ','ظ':'ᚴ','ع':'ᚵ','غ':'ᚶ','ف':'ᚷ','ق':'ᚸ','ك':'ᚹ','ل':'ᚺ','م':'ᚻ','ن':'ᚼ','ه':'ᚽ','و':'ᚾ','ي':'ᚿ','ى':'ᛀ','ة':'ᛁ','ؤ':'ᛂ','ئ':'ᛃ','ـ':'ᛄ'};
  const EN_RUNIC = {'a':'ᛅ','b':'ᛆ','c':'ᛇ','d':'ᛈ','e':'ᛉ','f':'ᛊ','g':'ᛋ','h':'ᛌ','i':'ᛍ','j':'ᛎ','k':'ᛏ','l':'ᛐ','m':'ᛑ','n':'ᛒ','o':'ᛓ','p':'ᛔ','q':'ᛕ','r':'ᛖ','s':'ᛗ','t':'ᛘ','u':'ᛙ','v':'ᛚ','w':'ᛛ','x':'ᛜ','y':'ᛝ','z':'ᛞ','A':'ᛟ','B':'ᛠ','C':'ᛡ','D':'ᛢ','E':'ᛣ','F':'ᛤ','G':'ᛥ','H':'ᛦ','I':'ᛧ','J':'ᛨ','K':'ᛩ','L':'ᛪ','M':'᛫','N':'᛬','O':'᛭','P':'ᛮ','Q':'ᛯ','R':'ᛰ','S':'ᛱ','T':'ᛲ','U':'ᛳ','V':'ᛴ','W':'ᛵ','X':'ᛶ','Y':'ᛷ','Z':'ᛸ'};
  const HE_RUNIC = {'א':'ᚁ','ב':'ᚂ','ג':'ᚃ','ד':'ᚄ','ה':'ᚅ','ו':'ᚆ','ז':'ᚇ','ח':'ᚈ','ט':'ᚉ','י':'ᚊ','כ':'ᚋ','ך':'ᚌ','ל':'ᚍ','מ':'ᚎ','ם':'ᚏ','נ':'ᚐ','ן':'ᚑ','ס':'ᚒ','ע':'ᚓ','פ':'ᚔ','ף':'ᚕ','צ':'ᚖ','ץ':'ᚗ','ק':'ᚘ','ר':'ᚙ','ש':'ᚚ','ת':'᚛'};
  const NUM_RUNIC = {'0':'⓿','1':'❶','2':'❷','3':'❸','4':'❹','5':'❺','6':'❻','7':'❼','8':'❽','9':'❾'};

  const STYLES = {
    hiero: { maps: [AR_HIERO, EN_HIERO, HE_HIERO, NUM_HIERO], space: '𓊽' },
    math:  { maps: [AR_MATH, EN_MATH, HE_MATH, NUM_MATH], space: '·' },
    runic: { maps: [AR_RUNIC, EN_RUNIC, HE_RUNIC, NUM_RUNIC], space: '⊹' }
  };

  // ===== Steganography Layer =====
  const HEX_TO_ZW = {
    '0':'\u200B','1':'\u200C','2':'\u200D','3':'\u2060',
    '4':'\u2061','5':'\u2062','6':'\u2063','7':'\u2064',
    '8':'\u206A','9':'\u206B','a':'\u206C','b':'\u206D',
    'c':'\u206E','d':'\u206F','e':'\uFEFF','f':'\u180E'
  };
  const ZW_TO_HEX = {};
  for (const [k, v] of Object.entries(HEX_TO_ZW)) ZW_TO_HEX[v] = k;

  function textToHex(text) {
    let hex = '';
    for (const ch of text) hex += ch.codePointAt(0).toString(16).padStart(6, '0');
    return hex;
  }

  function hexToText(hex) {
    let result = '';
    for (let i = 0; i < hex.length; i += 6) {
      const cp = parseInt(hex.substr(i, 6), 16);
      if (cp > 0) result += String.fromCodePoint(cp);
    }
    return result;
  }

  function hexToZW(hex) {
    return [...hex].map(c => HEX_TO_ZW[c] || '').join('');
  }

  function zwToHex(text) {
    let result = '';
    for (const ch of text) {
      if (ZW_TO_HEX[ch] !== undefined) result += ZW_TO_HEX[ch];
    }
    return result;
  }

  // ===== Shuffle with password =====
  async function hashPassword(password) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    return new Uint8Array(buf);
  }

  function makePRNG(hashBytes) {
    let state = 0;
    for (const b of hashBytes) state = ((state << 8) | b) >>> 0;
    return function() {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      state >>>= 0;
      return state / 0xFFFFFFFF;
    };
  }

  async function getMap(style, password) {
    const cfg = STYLES[style];
    const combined = Object.assign({}, ...cfg.maps);
    const keys = Object.keys(combined);
    const values = Object.values(combined);

    if (!password) {
      const map = {};
      for (let i = 0; i < keys.length; i++) map[keys[i]] = values[i];
      return { forward: map, space: cfg.space };
    }

    const hash = await hashPassword(password + '|salt|' + style);
    const rng = makePRNG(hash);
    const shuffled = [...values];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const map = {};
    for (let i = 0; i < keys.length; i++) map[keys[i]] = shuffled[i];
    return { forward: map, space: cfg.space };
  }

  async function encrypt(plaintext, opts) {
    const { password, cover, style } = opts;
    const useStyle = style || 'hiero';

    // Layer 1: text → symbols (with shuffle if password)
    const { forward, space } = await getMap(useStyle, password);
    let symbolic = '';
    for (const ch of plaintext) {
      if (ch === ' ' || ch === '\u00A0') symbolic += space;
      else symbolic += forward[ch] !== undefined ? forward[ch] : ch;
    }

    // Layer 2: symbols → hex codepoints
    const hex = textToHex(symbolic);

    // Layer 3: hex → zero-width chars → inject into cover
    const zw = hexToZW(hex);
    return cover[0] + zw + cover.slice(1);
  }

  async function decrypt(text, opts) {
    const { password } = opts;

    // Layer 3 reverse
    const hex = zwToHex(text);
    if (hex.length === 0) throw new Error('لا توجد رسالة مخفية في النص');

    // Layer 2 reverse
    const symbolic = hexToText(hex);

    // Try each style
    const styles = Object.keys(STYLES);
    let best = null;
    let bestScore = 0;

    for (const s of styles) {
      const { forward, space } = await getMap(s, password);
      const reverse = {};
      for (const [k, v] of Object.entries(forward)) reverse[v] = k;
      reverse[space] = ' ';

      let plaintext = '';
      let knownChars = 0;
      for (const ch of Array.from(symbolic)) {
        if (reverse[ch] !== undefined) {
          plaintext += reverse[ch];
          knownChars++;
        } else {
          plaintext += ch;
        }
      }
      const total = Array.from(symbolic).length;
      const ratio = total > 0 ? knownChars / total : 0;
      if (ratio > bestScore) {
        bestScore = ratio;
        best = plaintext;
      }
    }

    if (bestScore < 0.3) throw new Error('فشل فك التشفير - تحقق من كلمة السر');
    return best;
  }

  return { encrypt, decrypt };

})();

window.Fusion = Fusion;
