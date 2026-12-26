export type UploadedDoc = {
  id: string;
  kind: string;
  name: string;
  mime: string;
  dataUrl: string;
  size: number;
  at: number;
};

const KEY = "visahub365.docs.v1";

type Store = Record<string, UploadedDoc[]>;

function readAll(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

function writeAll(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function loadDocs(clientId: string): UploadedDoc[] {
  return readAll()[clientId] ?? [];
}

export function saveDoc(clientId: string, doc: UploadedDoc): { ok: boolean; reason?: string } {
  const store = readAll();
  const list = store[clientId] ?? [];
  const next = [doc, ...list];
  store[clientId] = next;
  if (!writeAll(store)) {
    return { ok: false, reason: "Device storage is full. Remove an old document and try again." };
  }
  return { ok: true };
}

export function deleteDoc(clientId: string, id: string): UploadedDoc[] {
  const store = readAll();
  const list = (store[clientId] ?? []).filter((d) => d.id !== id);
  store[clientId] = list;
  writeAll(store);
  return list;
}

const MAX_BYTES = 3.2 * 1024 * 1024;

async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", 0.78);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export async function fileToDoc(file: File, kind: string): Promise<UploadedDoc> {
  if (file.size > MAX_BYTES) {
    throw new Error(`${file.name} is ${(file.size / 1048576).toFixed(1)} MB. Please keep files under 3 MB.`);
  }
  const isImage = file.type.startsWith("image/");
  const dataUrl = isImage ? await compressImage(file) : await readAsDataUrl(file);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    kind,
    name: file.name,
    mime: isImage ? "image/jpeg" : file.type || "application/octet-stream",
    dataUrl,
    size: Math.round((dataUrl.length * 3) / 4),
    at: Date.now(),
  };
}

export const DOC_KINDS = ["Passport", "Photo", "Insurance", "Other"] as const;
