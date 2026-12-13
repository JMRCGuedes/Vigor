export const nf = (n: number, d = 0) =>
  new Intl.NumberFormat("pt-PT", { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: true })
    .format(n)
    .replace(/ | /g, " ");

export const kg = (n: number | null | undefined) => (n == null ? "—" : `${nf(n, 1)} kg`);

/** Data local em YYYY-MM-DD (não UTC). */
export function iso(d: Date = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export const today = () => iso();
export function parseIso(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(s: string, n: number) {
  const d = parseIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}
export function daysBetween(a: string, b: string) {
  return Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / 86400000);
}
/** 1 = segunda … 7 = domingo */
export function weekday(s: string) {
  const g = parseIso(s).getDay();
  return g === 0 ? 7 : g;
}
export function mondayOf(s: string) {
  return addDays(s, 1 - weekday(s));
}
export const WD_SHORT = ["", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
export const WD_LETTER = ["", "S", "T", "Q", "Q", "S", "S", "D"];
const WD_LONG = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export function shortDate(s: string, withYear = false) {
  const d = parseIso(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ""}`;
}
export function longDate(s: string) {
  const d = parseIso(s);
  return `${WD_LONG[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
export function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}
