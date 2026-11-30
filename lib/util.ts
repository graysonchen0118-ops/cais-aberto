const FUSO = "America/Sao_Paulo";

export const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const fReal = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const reais = (n: number) => fReal.format(Number.isInteger(n) ? n : Math.round(n * 100) / 100).replace(/,(\d)$/, ",$10");

/** Dia no fuso de Paraty, no formato AAAA-MM-DD. */
export const diaLocal = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));

const meioDia = (dia: string) => new Date(`${dia}T12:00:00Z`);
export const somaDias = (dia: string, n: number) => new Date(meioDia(dia).getTime() + n * 86400000).toISOString().slice(0, 10);
export const diaDaSemana = (dia: string) => meioDia(dia).getUTCDay();

/** Momento da saída. Paraty fica em UTC-3 o ano inteiro. */
export const momento = (s: { data: string; hora: string }) => new Date(`${s.data}T${s.hora}:00-03:00`).getTime();

const limpa = (s: string) => s.replace(/\./g, "").replace(/ de /g, " ");
const fSemana = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" });
const fSemanaLonga = new Intl.DateTimeFormat("pt-BR", { weekday: "long", timeZone: "UTC" });
const fDiaMes = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" });
const fQuando = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: FUSO });

export const semana = (dia: string) => limpa(fSemana.format(meioDia(dia)));
export const semanaLonga = (dia: string) => fSemanaLonga.format(meioDia(dia));
export const diaMes = (dia: string) => limpa(fDiaMes.format(meioDia(dia)));
export const quando = (ms: number) => limpa(fQuando.format(new Date(ms)));

export function rotuloDia(dia: string, hoje: string) {
  if (dia === hoje) return "hoje";
  if (dia === somaDias(hoje, 1)) return "amanhã";
  return `${semana(dia)}, ${diaMes(dia)}`;
}

export const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const duracao = (h: number) => {
  const i = Math.floor(h);
  const m = Math.round((h - i) * 60);
  return m ? `${i}h${String(m).padStart(2, "0")}` : `${i} h`;
};

export const pessoas = (n: number) => `${n} ${n === 1 ? "pessoa" : "pessoas"}`;
export const vagas = (n: number) => `${n} ${n === 1 ? "vaga" : "vagas"}`;

export const normaliza = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const relogio = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** Gerador com semente: os dados de início saem iguais em qualquer navegador. */
export function semente(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const slugDe = (s: string) =>
  normaliza(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
