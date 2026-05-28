/* ===========================
   Cipher 1: Zero-Width Chars
   إخفاء كامل بأحرف Unicode غير مرئية
=========================== */

const ZeroWidth = (function() {

  const ZERO = '\u200B';   // 0
  const ONE  = '\u200C';   // 1

  async function encrypt(plaintext, opts) {
    const { cover } = opts;
    if (!cover) throw new Error('نص الغلاف مطلوب');

    // Text → UTF-8 bytes → bits
    const bytes = new TextEncoder().encode(plaintext);
    let bits = '';
    for (const b of bytes) bits += b.toString(2).padStart(8, '0');

    // Bits → zero-width chars
    let hidden = '';
    for (const bit of bits) hidden += (bit === '1') ? ONE : ZERO;

    // Insert hidden chars after first char of cover
    return cover[0] + hidden + cover.slice(1);
  }

  async function decrypt(text, opts) {
    // Extract only zero-width chars
    let bits = '';
    for (const c of text) {
      if (c === ONE) bits += '1';
      else if (c === ZERO) bits += '0';
    }
    if (bits.length === 0) throw new Error('لا توجد رسالة مخفية في هذا النص');

    // Bits → bytes → text
    const bytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      const byte = bits.slice(i, i + 8);
      if (byte.length === 8) bytes.push(parseInt(byte, 2));
    }
    return new TextDecoder('utf-8').decode(new Uint8Array(bytes));
  }

  return { encrypt, decrypt };

})();

window.ZeroWidth = ZeroWidth;
