import type { Estado } from "./loja";
import type { Passeio, Saida } from "./tipos";
import { ocupa } from "./regras/reserva";
import { seguras } from "./regras/vagas";
import { momento } from "./util";

/** Índice das vagas de todas as saídas em uma única passada pelas reservas. */
export function indice(e: Estado, agora: number) {
  const vendidas = new Map<string, number>();
  for (const r of e.reservas) if (ocupa(r)) vendidas.set(r.saidaId, (vendidas.get(r.saidaId) ?? 0) + r.pessoas);
  const porPasseio = new Map<string, Saida[]>();
  for (const s of e.saidas) {
    const l = porPasseio.get(s.passeioId);
    if (l) l.push(s);
    else porPasseio.set(s.passeioId, [s]);
  }
  porPasseio.forEach((l) => l.sort((a, b) => momento(a) - momento(b)));

  const livres = (s: Saida) => Math.max(0, s.vagas - (vendidas.get(s.id) ?? 0) - seguras(s, agora));
  const aberta = (s: Saida) => (s.status === "prevista" || s.status === "confirmada") && momento(s) > agora;
  const proximas = (p: Passeio, n = 1, dia?: string) => (porPasseio.get(p.id) ?? []).filter((s) => aberta(s) && (!dia || s.data === dia) && livres(s) >= n);
  return { vendidas: (s: Saida) => vendidas.get(s.id) ?? 0, livres, aberta, proximas, saidasDe: (id: string) => porPasseio.get(id) ?? [] };
}

export type Indice = ReturnType<typeof indice>;
