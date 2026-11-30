import type { Parceiro, Reserva, Saida } from "../tipos";

export type SituacaoRepasse = "retido" | "liberado" | "pago" | "devolvido";

export const valorDoParceiro = (reserva: Reserva, parceiro: Parceiro) =>
  Math.round(reserva.total * (1 - parceiro.comissao) * 100) / 100;

/** O dinheiro só segue para o parceiro depois que o passeio acontece. */
export const podeRepassar = (saida: Saida, reserva: Reserva) =>
  saida.status === "realizada" && reserva.estado === "realizada";

export function situacao(saida: Saida, reserva: Reserva): SituacaoRepasse {
  if (reserva.estado === "reembolsada") return "devolvido";
  if (reserva.repassada) return "pago";
  return podeRepassar(saida, reserva) ? "liberado" : "retido";
}
