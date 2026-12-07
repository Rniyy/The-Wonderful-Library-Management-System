const SPINE_COLORS = ['#6D2F2C', '#234A5C', '#314F3B', '#6E5129', '#2C3558', '#55303F'];

export function spineColor(id: number, title: string): string {
  let hash = 0;
  for (const ch of `${id}:${title}`) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINE_COLORS[hash % SPINE_COLORS.length];
}

export const pad = (id: number) => String(id).padStart(4, '0');

export function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
