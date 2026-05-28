/* ===========================
   Cipher 3: Homoglyph
   استبدال الحروف بأحرف شبيهة بصرياً
=========================== */

const Homoglyph = (function() {

  const MAP = {
    // Latin lowercase
    'a':'а','c':'с','e':'е','o':'о','p':'р','x':'х','y':'у','i':'і','j':'ј','s':'ѕ','h':'һ','k':'ҝ','d':'ԁ','l':'ӏ','n':'ո','m':'ⅿ','b':'Ь','g':'ɡ','q':'ԛ','v':'ѵ','w':'ԝ','u':'ս','t':'τ','r':'г','f':'ƒ','z':'ᴢ',
    // Latin uppercase
    'A':'А','B':'В','C':'С','E':'Е','H':'Н','I':'І','K':'К','M':'М','O':'О','P':'Р','S':'Ѕ','T':'Т','X':'Х','Y':'У','J':'Ј','N':'Ν','Z':'Ζ','D':'Ꭰ','F':'Ϝ','G':'Ԍ','L':'Ꮮ','Q':'Ԛ','R':'Ꭱ','U':'Ս','V':'Ѵ','W':'Ԝ',
    // Arabic ↔ Persian similar
    'ي':'ی','ك':'ک'
  };

  const REVERSE = {};
  for (const [k, v] of Object.entries(MAP)) REVERSE[v] = k;

  const LEVELS = {
    light: 0.3,
    medium: 0.6,
    max: 1.0
  };

  async function encrypt(text, opts) {
    const prob = LEVELS[opts.level || 'light'];
    let result = '';
    for (const ch of text) {
      if (MAP[ch] !== undefined && Math.random() < prob) {
        result += MAP[ch];
      } else {
        result += ch;
      }
    }
    return result;
  }

  async function decrypt(text, opts) {
    let result = '';
    let restored = 0;
    for (const ch of text) {
      if (REVERSE[ch] !== undefined) {
        result += REVERSE[ch];
        restored++;
      } else {
        result += ch;
      }
    }
    if (restored === 0) {
      // النص ربما طبيعي بدون استبدال
      return text;
    }
    return result;
  }

  return { encrypt, decrypt };

})();

window.Homoglyph = Homoglyph;
