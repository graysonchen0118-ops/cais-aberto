import type { Categoria, Dificuldade, EstadoReserva, Forma, Motivo, StatusSaida, Tom } from "./tipos";

export const CATEGORIA: Record<Categoria, string> = {
  mar: "Barco e mar",
  cachoeira: "Cachoeiras",
  trilha: "Trilhas",
  cultura: "Cultura",
  sabores: "Sabores",
};

export const CATEGORIAS = Object.keys(CATEGORIA) as Categoria[];

export const DIFICULDADE: Record<Dificuldade, string> = { leve: "Leve", moderada: "Moderada", intensa: "Intensa" };

export const MOTIVO: Record<Motivo, { curto: string; aviso: string }> = {
  mar: { curto: "Mar agitado", aviso: "o mar está agitado e o barco não sai com segurança" },
  chuva: { curto: "Chuva forte", aviso: "a chuva forte deixou o caminho inseguro" },
  grupo: { curto: "Grupo mínimo não fechou", aviso: "o grupo mínimo para esta saída não fechou" },
  guia: { curto: "Guia indisponível", aviso: "o guia teve um imprevisto e não poderá conduzir o grupo" },
};

export const MOTIVOS = Object.keys(MOTIVO) as Motivo[];

export const STATUS: Record<StatusSaida, { nome: string; tom: Tom }> = {
  prevista: { nome: "Prevista", tom: "info" },
  confirmada: { nome: "Confirmada", tom: "ok" },
  cancelada: { nome: "Não sai", tom: "erro" },
  realizada: { nome: "Realizada", tom: "ok" },
};

export const ESTADO: Record<EstadoReserva, { nome: string; tom: Tom }> = {
  paga: { nome: "Paga", tom: "info" },
  escolher: { nome: "Turista escolhendo", tom: "alerta" },
  remarcada: { nome: "Remarcada", tom: "info" },
  reembolsada: { nome: "Reembolsada", tom: "erro" },
  realizada: { nome: "Realizada", tom: "ok" },
};

export const ESTADOS = Object.keys(ESTADO) as EstadoReserva[];

export const FORMA: Record<Forma, string> = { pix: "Pix", cartao: "Cartão" };
