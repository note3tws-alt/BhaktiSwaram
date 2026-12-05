export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  if (m >= 60) return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function totalDuration(secs: number[]): string {
  const total = secs.reduce((a, b) => a + b, 0);
  const h = Math.floor(total / 3600);
  const m = Math.round((total % 3600) / 60);
  return h ? `${h} hr ${m} min` : `${m} min`;
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function greeting(date = new Date()): { label: string; native: string } {
  const h = date.getHours();
  if (h < 12) return { label: 'Good morning', native: 'സുപ്രഭാതം' };
  if (h < 17) return { label: 'Good afternoon', native: 'നമസ്കാരം' };
  return { label: 'Good evening', native: 'ശുഭസന്ധ്യ' };
}
