/** Turns a picked, dropped or pasted image into a small JPEG data URL, so covers stay light in the database. */
export async function fileToCover(file: Blob & { name?: string }, longestSide = 800): Promise<string> {
  const name = file.name ?? '';
  if (/hei[cf]/.test(file.type) || /\.(heic|heif)$/i.test(name)) throw new Error('HEIC/HEIF photos can’t be used in the browser — export a JPG or PNG instead.');
  if (!file.type.startsWith('image/')) throw new Error('That isn’t an image file.');
  if (file.size > 15 * 1024 * 1024) throw new Error('That image is too large (max 15 MB).');
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error('The browser can’t read that image — try a JPG or PNG.'); }
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.86);
}

/** First image found on a paste or drop event, if any. */
export function imageFrom(data: DataTransfer | null): File | null {
  if (!data) return null;
  for (const f of Array.from(data.files)) if (f.type.startsWith('image/')) return f;
  for (const item of Array.from(data.items ?? [])) {
    if (item.kind === 'file' && item.type.startsWith('image/')) return item.getAsFile();
  }
  return null;
}
