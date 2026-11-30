import type { Motivo, Reserva, Saida } from "../tipos";

/** Reserva que ainda vai para a água, a trilha ou a mesa. */
export const ativa = (r: Reserva) => r.estado === "paga" || r.estado === "remarcada";

/** Reserva que ocupa lugar na saída. */
export const ocupa = (r: Reserva) => ativa(r) || r.estado === "realizada";

/** O passeio não sai, mas a reserva continua viva: quem escolhe é o turista. */
export function cancelarPasseio(
  saida: Saida,
  reservas: Reserva[],
  motivo: Motivo,
): Reserva[] {
  return reservas.map((r) =>
    r.saidaId === saida.id && ativa(r) ? { ...r, estado: "escolher", motivo } : r,
  );
}

export function concluirPasseio(saida: Saida, reservas: Reserva[]): Reserva[] {
  return reservas.map((r) =>
    r.saidaId === saida.id && ativa(r) ? { ...r, estado: "realizada" } : r,
  );
}

export function remarcar(reserva: Reserva, nova: Saida): Reserva {
  return {
    ...reserva,
    veioDe: reserva.saidaId,
    saidaId: nova.id,
    estado: "remarcada",
    motivo: undefined,
  };
}

export function reembolsar(reserva: Reserva): Reserva {
  return { ...reserva, estado: "reembolsada" };
}
