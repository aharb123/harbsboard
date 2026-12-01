// Key-value persistence on this device: IndexedDB, with localStorage as the fallback.
// Everything is read into memory once, so the rest of the app can stay synchronous.
const DB = 'harbs-board';
const TABLE = 'profile';
const PREFIX = 'harb.p.';

const memory = new Map();
const dirty = new Set();
let db = null;
let timer = 0;
export let storageKind = 'memory';

const request = r => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });

function openDb() {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(TABLE);
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
    setTimeout(() => reject(new Error('IndexedDB did not open')), 3000);
  });
}

export async function initStore() {
  try {
    db = await openDb();
    const table = db.transaction(TABLE).objectStore(TABLE);
    const [keys, values] = await Promise.all([request(table.getAllKeys()), request(table.getAll())]);
    keys.forEach((key, i) => memory.set(key, values[i]));
    storageKind = 'indexeddb';
    navigator.storage?.persist?.().catch(() => {});
  } catch {
    db = null;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith(PREFIX)) memory.set(key.slice(PREFIX.length), JSON.parse(localStorage.getItem(key)));
      }
      localStorage.setItem(PREFIX + 'probe', '1');
      localStorage.removeItem(PREFIX + 'probe');
      storageKind = 'localstorage';
    } catch { storageKind = 'memory'; }
  }
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
}

/** Returns a copy, so callers cannot change stored data by accident. */
export function get(key, fallback) {
  return memory.has(key) ? structuredClone(memory.get(key)) : structuredClone(fallback);
}

export function set(key, value) {
  memory.set(key, structuredClone(value));
  dirty.add(key);
  clearTimeout(timer);
  timer = setTimeout(flush, 150);
}

export function flush() {
  clearTimeout(timer);
  if (!dirty.size) return Promise.resolve();
  const keys = [...dirty];
  dirty.clear();
  if (db) {
    return new Promise(resolve => {
      const tx = db.transaction(TABLE, 'readwrite');
      for (const key of keys) {
        if (memory.has(key)) tx.objectStore(TABLE).put(memory.get(key), key);
        else tx.objectStore(TABLE).delete(key);
      }
      tx.oncomplete = resolve;
      tx.onerror = tx.onabort = () => { console.error('Saving failed', tx.error); keys.forEach(k => dirty.add(k)); resolve(); };
    });
  }
  if (storageKind === 'localstorage') {
    for (const key of keys) {
      try {
        if (memory.has(key)) localStorage.setItem(PREFIX + key, JSON.stringify(memory.get(key)));
        else localStorage.removeItem(PREFIX + key);
      } catch (error) { console.error('Saving failed', error); }
    }
  }
  return Promise.resolve();
}

export function keys() { return [...memory.keys()]; }
export function remove(key) { memory.delete(key); dirty.add(key); return flush(); }
