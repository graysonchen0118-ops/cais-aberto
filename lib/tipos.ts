import type { ChaveFoto } from "./fotos";

export type Categoria = "mar" | "cachoeira" | "trilha" | "cultura" | "sabores";
export type Dificuldade = "leve" | "moderada" | "intensa";
export type Motivo = "mar" | "chuva" | "grupo" | "guia";
export type StatusSaida = "prevista" | "confirmada" | "cancelada" | "realizada";
export type EstadoReserva = "paga" | "escolher" | "remarcada" | "reembolsada" | "realizada";
export type Forma = "pix" | "cartao";
export type Tom = "ok" | "alerta" | "erro" | "info";

export interface Parceiro {
  id: string;
  nome: string;
  pessoa: string;
  papel: string;
  frase: string;
  foto: ChaveFoto;
  /** Parte do valor que fica com a plataforma. */
  comissao: number;
}

export interface Passeio {
  id: string;
  slug: string;
  nome: string;
  resumo: string;
  descricao: string;
  categoria: Categoria;
  parceiroId: string;
  preco: number;
  duracao: number;
  vagas: number;
  minimo: number;
  horarios: string[];
  /** 0 = domingo, 6 = sábado. */
  dias: number[];
  dificuldade: Dificuldade;
  encontro: string;
  inclui: string[];
  levar: string[];
  fotos: ChaveFoto[];
  dependeDoMar: boolean;
  ativo: boolean;
}

export interface Pedido {
  id: string;
  cliente: string;
  pessoas: number;
}

export interface Trava extends Pedido {
  saidaId: string;
  ate: number;
}

export interface Saida {
  id: string;
  passeioId: string;
  data: string;
  hora: string;
  vagas: number;
  status: StatusSaida;
  motivo?: Motivo;
  travas: Trava[];
}

export interface Evento {
  quando: number;
  texto: string;
  tom: Tom;
}

export interface Reserva {
  codigo: string;
  passeioId: string;
  saidaId: string;
  /** Saída de origem, quando a reserva foi remarcada. */
  veioDe?: string;
  nome: string;
  email: string;
  celular: string;
  pessoas: number;
  total: number;
  forma: Forma;
  estado: EstadoReserva;
  motivo?: Motivo;
  criada: number;
  repassada?: number;
  historico: Evento[];
}

export interface Condicao {
  ondas: number;
  vento: number;
  chuva: number;
}

export interface Toast {
  id: number;
  texto: string;
  tom: Tom;
}
