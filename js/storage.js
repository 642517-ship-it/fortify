/* ===========================
   Fortify - Storage System
   localStorage + IndexedDB
=========================== */

const Storage = (function() {
  'use strict';

  const SETTINGS_KEY = 'fortify_settings_v1';
  const DB_NAME = 'fortify_db';
  const DB_VERSION = 2;
  const STORE_HISTORY = 'history';
  const STORE_COVERS = 'covers';
  const STORE_VAULT = 'vault_entries';

  let dbPromise = null;

  // ===== Default Settings =====
  const DEFAULT_SETTINGS = {
    language: 'ar',
    autoSaveHistory: true,
    showOnboarding: true,
    lastUsedMethod: null,
    customCovers: [],
    installedAt: Date.now()
  };

  // ===== Settings (localStorage) =====
  function getSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch(e) {
      console.error('Settings load error:', e);
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      return true;
    } catch(e) {
      console.error('Settings save error:', e);
      return false;
    }
  }

  function updateSetting(key, value) {
    const s = getSettings();
    s[key] = value;
    return saveSettings(s);
  }

  // ===== IndexedDB =====
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_HISTORY)) {
          const store = db.createObjectStore(STORE_HISTORY, {
            keyPath: 'id', autoIncrement: true
          });
          store.createIndex('timestamp', 'timestamp');
          store.createIndex('method', 'method');
        }
        if (!db.objectStoreNames.contains(STORE_COVERS)) {
          db.createObjectStore(STORE_COVERS, {
            keyPath: 'id', autoIncrement: true
          });
        }
        if (!db.objectStoreNames.contains(STORE_VAULT)) {
          const vstore = db.createObjectStore(STORE_VAULT, {
            keyPath: 'id', autoIncrement: true
          });
          vstore.createIndex('createdAt', 'createdAt');
        }
      };
    });
    return dbPromise;
  }

  // ===== History =====
  async function addHistory(entry) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      const store = tx.objectStore(STORE_HISTORY);
      const req = store.add({
        timestamp: Date.now(),
        method: entry.method,
        operation: entry.operation,  // 'encrypt' | 'decrypt'
        input: entry.input,
        output: entry.output,
        // ⚠️ لا نحفظ كلمات السر أبداً
        meta: entry.meta || {}
      });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function getHistory(limit = 50) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readonly');
      const store = tx.objectStore(STORE_HISTORY);
      const index = store.index('timestamp');
      const results = [];
      const req = index.openCursor(null, 'prev');
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor && results.length < limit) {
          results.push(cursor.value);
          cursor.continue();
        } else {
          resolve(results);
        }
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteHistory(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      const req = tx.objectStore(STORE_HISTORY).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async function clearHistory() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      const req = tx.objectStore(STORE_HISTORY).clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  // ===== Custom Covers =====
  async function getCustomCovers() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_COVERS, 'readonly');
      const req = tx.objectStore(STORE_COVERS).getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function addCustomCover(cover) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_COVERS, 'readwrite');
      const req = tx.objectStore(STORE_COVERS).add({
        title: cover.title,
        text: cover.text,
        createdAt: Date.now()
      });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteCustomCover(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_COVERS, 'readwrite');
      const req = tx.objectStore(STORE_COVERS).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  // ===== Vault Entries (مُشفّرة) =====
  async function vaultAddEntry(encryptedData) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VAULT, 'readwrite');
      const req = tx.objectStore(STORE_VAULT).add({
        ...encryptedData,
        createdAt: Date.now()
      });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function vaultGetEntries() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VAULT, 'readonly');
      const req = tx.objectStore(STORE_VAULT).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function vaultUpdateEntry(id, encryptedData) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VAULT, 'readwrite');
      const store = tx.objectStore(STORE_VAULT);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const existing = getReq.result;
        if (!existing) { reject(new Error('غير موجود')); return; }
        const updated = { ...existing, ...encryptedData, updatedAt: Date.now() };
        const putReq = store.put(updated);
        putReq.onsuccess = () => resolve(true);
        putReq.onerror = () => reject(putReq.error);
      };
      getReq.onerror = () => reject(getReq.error);
    });
  }

  async function vaultDeleteEntry(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VAULT, 'readwrite');
      const req = tx.objectStore(STORE_VAULT).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async function vaultClearAll() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VAULT, 'readwrite');
      const req = tx.objectStore(STORE_VAULT).clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  // ===== Export/Import =====
  async function exportData() {
    const settings = getSettings();
    const covers = await getCustomCovers();
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      customCovers: covers
    };
  }

  async function importData(data) {
    if (!data || data.version !== 1) {
      throw new Error('تنسيق الملف غير مدعوم');
    }
    if (data.settings) {
      saveSettings({ ...DEFAULT_SETTINGS, ...data.settings });
    }
    if (Array.isArray(data.customCovers)) {
      for (const cover of data.customCovers) {
        if (cover.title && cover.text) {
          await addCustomCover({ title: cover.title, text: cover.text });
        }
      }
    }
    return true;
  }

  // Public API
  return {
    getSettings,
    saveSettings,
    updateSetting,
    addHistory,
    getHistory,
    deleteHistory,
    clearHistory,
    getCustomCovers,
    addCustomCover,
    deleteCustomCover,
    vaultAddEntry,
    vaultGetEntries,
    vaultUpdateEntry,
    vaultDeleteEntry,
    vaultClearAll,
    exportData,
    importData
  };

})();
