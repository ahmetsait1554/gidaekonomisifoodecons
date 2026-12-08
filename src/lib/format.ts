export function fmtTr(n: number, minFrac = 2, maxFrac = 2): string {
  return n.toLocaleString('tr-TR', { minimumFractionDigits: minFrac, maximumFractionDigits: maxFrac });
}

export function pct(n: number): string {
  const s = n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return n >= 0 ? `+${s}%` : `${s}%`;
}
