const DB_NAME = "betterhomepage-media";
const STORE_NAME = "wallpapers";
const UPLOAD_KEY = "custom-upload";
const DEFAULT_MAX_FILE_BYTES = 20 * 1024 * 1024;

/**
 * Validates, decodes, and downscales an uploaded image file to a JPEG data URL.
 */
export function compressWallpaperFile(
  file,
  {
    maxBytes = DEFAULT_MAX_FILE_BYTES,
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.85,
  } = {}
) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith("image/")) {
      reject(new Error("Please select a valid image file."));
      return;
    }
    if (file.size > maxBytes) {
      reject(new Error("Image is too large (max 20 MB)."));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode the selected image."));
    };

    img.onload = () => {
      try {
        let w = img.width;
        let h = img.height;
        if (w > maxWidth || h > maxHeight) {
          const ratio = Math.min(maxWidth / w, maxHeight / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas rendering is unavailable."));
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.src = objectUrl;
  });
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
  });
}

export async function saveWallpaperData(dataUrl) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(dataUrl, UPLOAD_KEY);
    tx.oncomplete = () => {
      db.close();
      resolve(true);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error("Failed to store wallpaper"));
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error || new Error("Wallpaper storage aborted"));
    };
  });
}

export async function loadWallpaperData() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(UPLOAD_KEY);
    req.onsuccess = () => {
      db.close();
      resolve(req.result || "");
    };
    req.onerror = () => {
      db.close();
      reject(req.error || new Error("Failed to load wallpaper"));
    };
  });
}

export async function clearWallpaperData() {
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(UPLOAD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore cleanup errors when IndexedDB is unavailable
  }
}
