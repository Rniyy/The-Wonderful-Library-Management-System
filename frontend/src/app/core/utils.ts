const SPINE_COLORS = ['#5B6CFF', '#FF6B4A', '#12A67A', '#E5A30B', '#B455E8', '#17A2C9'];

export function spineColor(id: number, title: string): string {
  let hash = 0;
  for (const ch of `${id}:${title}`) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINE_COLORS[hash % SPINE_COLORS.length];
}

export function hue(id: number, title: string): number {
  let hash = 0;
  for (const ch of `${id}:${title}`) hash = (hash * 37 + ch.charCodeAt(0)) >>> 0;
  return (hash * 47) % 360;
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

const DAY = 86_400_000;
export const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / DAY);
export const daysLate = (iso: string) => Math.max(1, Math.ceil((Date.now() - new Date(iso).getTime()) / DAY));

export function ago(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 30 * 86_400) return `${Math.floor(s / 86_400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

/** A book's categories as a list (older servers only send the single `category` string). */
export const cats = (b: { categories?: string[]; category?: string }): string[] => b.categories ?? (b.category ? [b.category] : []);
