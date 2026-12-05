// Photo imports live entirely in this browser and origin. Metadata and originals
// are split so opening history does not deserialize every uploaded image.
const DB_NAME = 'onbill-table-photo-history-v1';
const META = 'metadata';
const IMAGES = 'originals';
let connection;

function openHistory() {
  if (connection) return connection;
  connection = new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore(META, {keyPath: 'id'}).createIndex('createdAt', 'createdAt');
      db.createObjectStore(IMAGES, {keyPath: 'id'});
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new DOMException('Хранилище фото занято другой вкладкой.', 'InvalidStateError'));
    request.onsuccess = () => {
      const db = request.result;
      const reset = () => { db.close(); connection = undefined; };
      db.onversionchange = reset;
      db.onclose = reset;
      resolve(db);
    };
  }).catch(error => {
    connection = undefined;
    throw error;
  });
  return connection;
}

async function useStores(stores, mode, run) {
  const db = await openHistory();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    let value, failure;
    tx.onerror = event => { failure ??= event.target.error; };
    tx.onabort = () => reject(failure ?? tx.error ?? new DOMException('Операция с историей прервана.', 'AbortError'));
    tx.oncomplete = () => resolve(value);
    const setResult = result => { value = result; };
    const protect = task => (...args) => {
      try { task(...args); }
      catch (error) {
        failure = error;
        tx.abort();
      }
    };
    protect(run)(tx, setResult, protect);
  });
}

export async function saveTablePhoto(blob, {name = blob?.name || 'Фото стола', layout = null, corners = null, thumbnail = null} = {}) {
  if (!(blob instanceof Blob) || !blob.size) throw new TypeError('Сначала выберите файл с фотографией.');
  const id = globalThis.crypto.randomUUID?.() ?? Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
  const meta = {id, name: String(name).slice(0, 300), type: blob.type, size: blob.size, createdAt: Date.now(), layout, corners, thumbnail};
  return useStores([META, IMAGES], 'readwrite', (tx, result) => {
    tx.objectStore(META).add(meta);
    tx.objectStore(IMAGES).add({id, blob});
    result(meta);
  });
}

export function updateTablePhoto(id, patch = {}) {
  return useStores([META], 'readwrite', (tx, result, protect) => {
    const store = tx.objectStore(META);
    const read = store.get(id);
    read.onsuccess = protect(() => {
      if (!read.result) throw new DOMException('Фото не найдено.', 'NotFoundError');
      const meta = read.result;
      for (const field of ['layout', 'corners', 'thumbnail']) {
        if (Object.hasOwn(patch, field)) meta[field] = patch[field];
      }
      store.put(meta);
      result(meta);
    });
  });
}

export function listTablePhotos() {
  return useStores([META], 'readonly', (tx, result, protect) => {
    const list = [];
    const read = tx.objectStore(META).index('createdAt').openCursor(null, 'prev');
    read.onsuccess = protect(() => {
      const cursor = read.result;
      if (!cursor) result(list);
      else { list.push(cursor.value); cursor.continue(); }
    });
  });
}

export function readTablePhoto(id) {
  return useStores([META, IMAGES], 'readonly', (tx, result, protect) => {
    const meta = tx.objectStore(META).get(id);
    const image = tx.objectStore(IMAGES).get(id);
    image.onsuccess = protect(() => {
      result(meta.result && image.result ? {...meta.result, blob: image.result.blob} : null);
    });
  });
}

export function deleteTablePhoto(id) {
  return useStores([META, IMAGES], 'readwrite', tx => {
    tx.objectStore(META).delete(id);
    tx.objectStore(IMAGES).delete(id);
  });
}
