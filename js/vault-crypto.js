/* ===========================
   Fortify - Vault Crypto
   نظام تشفير الخزنة بـ master password
=========================== */

const VaultCrypto = (function() {

  const ITERATIONS = 250000;  // أعلى من AES-Stego لأن الخزنة أكثر أهمية
  let cachedKey = null;       // المفتاح في الذاكرة فقط (يُمسح عند الإغلاق)
  let cachedSalt = null;

  // ===== مفتاح من كلمة السر =====
  async function deriveKey(password, salt) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      'raw', enc.encode(password),
      { name: 'PBKDF2' },
      false, ['deriveKey', 'deriveBits']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  // ===== Hash للتحقق فقط (لا يُستخدم للتشفير) =====
  async function makeVerifier(password, salt) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      'raw', enc.encode(password),
      { name: 'PBKDF2' },
      false, ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
      baseKey,
      256
    );
    return bytesToBase64(new Uint8Array(bits));
  }

  // ===== Helpers =====
  function bytesToBase64(bytes) {
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  // ===== Init: إنشاء الخزنة لأول مرة =====
  async function initVault(masterPassword) {
    if (masterPassword.length < 8) {
      throw new Error('كلمة سر التحكم يجب أن تكون 8 أحرف على الأقل');
    }
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const verifier = await makeVerifier(masterPassword, salt);

    const meta = {
      salt: bytesToBase64(salt),
      verifier,
      iterations: ITERATIONS,
      createdAt: Date.now()
    };
    localStorage.setItem('fortify_vault_meta', JSON.stringify(meta));

    // Cache key for current session
    cachedKey = await deriveKey(masterPassword, salt);
    cachedSalt = salt;

    return true;
  }

  function vaultExists() {
    return !!localStorage.getItem('fortify_vault_meta');
  }

  function isUnlocked() {
    return !!cachedKey;
  }

  function getMeta() {
    const raw = localStorage.getItem('fortify_vault_meta');
    return raw ? JSON.parse(raw) : null;
  }

  // ===== Unlock: فك قفل الخزنة =====
  async function unlock(masterPassword) {
    const meta = getMeta();
    if (!meta) throw new Error('الخزنة غير مُهيّأة');

    const salt = base64ToBytes(meta.salt);
    const verifier = await makeVerifier(masterPassword, salt);

    if (verifier !== meta.verifier) {
      throw new Error('كلمة السر غير صحيحة');
    }

    cachedKey = await deriveKey(masterPassword, salt);
    cachedSalt = salt;
    return true;
  }

  function lock() {
    cachedKey = null;
    cachedSalt = null;
  }

  // ===== Encrypt entry =====
  async function encryptEntry(plaintext) {
    if (!cachedKey) throw new Error('الخزنة مقفلة');
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cachedKey,
      new TextEncoder().encode(plaintext)
    );
    return {
      iv: bytesToBase64(iv),
      ct: bytesToBase64(new Uint8Array(ct))
    };
  }

  // ===== Decrypt entry =====
  async function decryptEntry(encrypted) {
    if (!cachedKey) throw new Error('الخزنة مقفلة');
    const iv = base64ToBytes(encrypted.iv);
    const ct = base64ToBytes(encrypted.ct);
    try {
      const pt = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        cachedKey,
        ct
      );
      return new TextDecoder().decode(pt);
    } catch(e) {
      throw new Error('فشل فك التشفير - الخزنة قد تكون تالفة');
    }
  }

  // ===== Reset: حذف الخزنة بالكامل =====
  function resetVault() {
    localStorage.removeItem('fortify_vault_meta');
    cachedKey = null;
    cachedSalt = null;
  }

  return {
    initVault,
    vaultExists,
    isUnlocked,
    unlock,
    lock,
    encryptEntry,
    decryptEntry,
    resetVault,
    getMeta
  };

})();

window.VaultCrypto = VaultCrypto;
