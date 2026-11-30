import type { Pedido, Reserva, Saida, Trava } from "../tipos";
import { ocupa } from "./reserva";

export const DEZ_MINUTOS = 10 * 60 * 1000;

export const vendidas = (saida: Saida, reservas: Reserva[]) =>
  reservas.reduce(
    (n, r) => (r.saidaId === saida.id && ocupa(r) ? n + r.pessoas : n),
    0,
  );

/** Trava vencida não conta: a vaga volta sozinha para a agenda. */
export const seguras = (saida: Saida, agora: number) =>
  saida.travas.reduce((n, t) => (t.ate > agora ? n + t.pessoas : n), 0);

export const vagasLivres = (saida: Saida, reservas: Reserva[], agora: number) =>
  Math.max(0, saida.vagas - vendidas(saida, reservas) - seguras(saida, agora));

/** A vaga é de quem chegou primeiro, e fica guardada por dez minutos. */
export function segurar(
  saida: Saida,
  livres: number,
  pedido: Pedido,
  agora: number,
): Trava | null {
  if (saida.status === "cancelada" || pedido.pessoas > livres) return null;

  return { ...pedido, saidaId: saida.id, ate: agora + DEZ_MINUTOS };
}
