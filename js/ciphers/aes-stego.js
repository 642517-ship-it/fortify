/* ===========================
   Cipher 4: AES-256-GCM + Stego
   تشفير عسكري + إخفاء في نص
=========================== */

const AesStego = (function() {

  const HEX_TO_ZW = {
    '0':'\u200B','1':'\u200C','2':'\u200D','3':'\u2060',
    '4':'\u2061','5':'\u2062','6':'\u2063','7':'\u2064',
    '8':'\u206A','9':'\u206B','a':'\u206C','b':'\u206D',
    'c':'\u206E','d':'\u206F','e':'\uFEFF','f':'\u180E'
  };
  const ZW_TO_HEX = {};
  for (const [k, v] of Object.entries(HEX_TO_ZW)) ZW_TO_HEX[v] = k;

  async function deriveKey(password, salt) {
    const enc = new TextEncoder();
    const km = await crypto.subtle.importKey(
      'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      km,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  function bytesToHex(bytes) {
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes;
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

  async function encrypt(plaintext, opts) {
    const { password, cover } = opts;
    if (password.length < 4) throw new Error('كلمة السر قصيرة (4 أحرف على الأقل)');

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(password, salt);
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(plaintext)
    );

    const combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength);
    combined.set(salt, 0);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(ciphertext), salt.length + iv.length);

    const hex = bytesToHex(combined);
    const zw = hexToZW(hex);

    return cover[0] + zw + cover.slice(1);
  }

  async function decrypt(text, opts) {
    const { password } = opts;
    const hex = zwToHex(text);
    if (hex.length === 0) throw new Error('لا توجد رسالة مخفية في النص');

    const bytes = hexToBytes(hex);
    if (bytes.length < 29) throw new Error('النص المُشفّر غير صالح');

    const salt = bytes.slice(0, 16);
    const iv = bytes.slice(16, 28);
    const ciphertext = bytes.slice(28);

    try {
      const key = await deriveKey(password, salt);
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        ciphertext
      );
      return new TextDecoder().decode(decrypted);
    } catch(e) {
      throw new Error('كلمة السر خاطئة أو النص تالف');
    }
  }

  return { encrypt, decrypt };

})();

window.AesStego = AesStego;
