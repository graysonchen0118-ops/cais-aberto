import type { Condicao, EstadoReserva, Evento, Forma, Motivo, Passeio, Reserva, Saida } from "../tipos";
import { MOTIVO } from "../nomes";
import { diaDaSemana, diaLocal, diaMes, momento, semente, somaDias } from "../util";

const NOMES = ["Mariana", "Bruno", "Letícia", "Gustavo", "Aline", "Thiago", "Camila", "Felipe", "Patrícia", "Rodrigo", "Vanessa", "Diego", "Júlia", "Marcelo", "Beatriz", "Leandro", "Sofia", "Renato", "Larissa", "Eduardo", "Priscila", "Otávio", "Cecília", "Vinícius", "Natália", "Henrique", "Débora", "Igor", "Lúcia", "Murilo", "Elisa", "Caio"];
const SOBRENOMES = ["Teixeira", "Moura", "Barros", "Campos", "Freitas", "Cardoso", "Rezende", "Pinheiro", "Tavares", "Duarte", "Fonseca", "Peixoto", "Siqueira", "Vieira", "Macedo", "Brandão", "Xavier", "Queiroz", "Antunes", "Sampaio"];
const DDD = ["11", "21", "31", "41", "19", "12", "24", "61"];

const DIA = 86400000;
const HORA = 3600000;

/** O próximo dia em que a escuna das nove ainda pode ser decidida com calma. */
export function diaEmFoco(agora: number) {
  const hoje = diaLocal(agora);
  return momento({ data: hoje, hora: "09:00" }) - agora > HORA ? hoje : somaDias(hoje, 1);
}

/** Condições do mar e do tempo: no dia em foco, o mar está agitado. */
export function condicoes(hoje: string): Record<string, Condicao> {
  const base: [number, number, number][] = [[2.1, 34, 2], [1.0, 16, 0], [0.7, 12, 0], [0.8, 14, 4], [1.1, 18, 12], [1.7, 27, 22], [1.2, 20, 8], [0.8, 13, 0], [0.6, 10, 0], [0.9, 15, 3]];
  const r: Record<string, Condicao> = {};
  for (let i = -7; i < 22; i++) {
    const [ondas, vento, chuva] = i >= 0 && i < base.length ? base[i] : [0.7 + ((i * 7 + 70) % 5) / 10, 11 + ((i * 5 + 70) % 8), (i * 3 + 60) % 6];
    r[somaDias(hoje, i)] = { ondas, vento, chuva };
  }
  return r;
}

export function cria(agora: number, passeios: Passeio[]) {
  const hoje = diaLocal(agora);
  const foco = diaEmFoco(agora);
  const sorte = semente(20261205);
  const um = <T,>(l: T[]) => l[Math.floor(sorte() * l.length)];
  const saidas: Saida[] = [];
  const reservas: Reserva[] = [];
  // As reservas de início vão de 1201 em diante; as novas começam em 5001.
  let n = 1201;

  const nova = (passeio: Passeio, saida: Saida, pessoas: number, estado: EstadoReserva, extra: Partial<Reserva> = {}) => {
    const nome = extra.nome ?? `${um(NOMES)} ${um(SOBRENOMES)}`;
    const limite = Math.min(momento(saida) - 5 * HORA, agora - 20 * 60000);
    const criada = limite - Math.floor(sorte() * 9 * DIA);
    const historico: Evento[] = [{ quando: criada, texto: "Pagamento confirmado e vaga garantida", tom: "ok" }];
    const motivo = extra.motivo;
    if (estado === "escolher" || estado === "reembolsada") {
      const t = Math.min(momento(saida) - 2 * HORA, agora - 15 * 60000);
      historico.push({ quando: t, texto: `A saída não vai acontecer: ${MOTIVO[motivo ?? "mar"].aviso}`, tom: "alerta" });
      if (estado === "reembolsada") historico.push({ quando: t + 40 * 60000 > agora ? agora - 60000 : t + 40 * 60000, texto: "Turista escolheu receber o valor de volta", tom: "info" });
    }
    if (estado === "realizada") historico.push({ quando: Math.min(momento(saida) + passeio.duracao * HORA, agora - 60000), texto: "Passeio realizado, repasse liberado para o parceiro", tom: "ok" });
    const forma: Forma = sorte() < 0.68 ? "pix" : "cartao";
    const email = `${nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, ".")}@correio.example`;
    const r: Reserva = {
      codigo: `CA-${n++}`,
      passeioId: passeio.id,
      saidaId: saida.id,
      nome,
      email,
      celular: `(${um(DDD)}) 90000-${String(1000 + Math.floor(sorte() * 8999))}`,
      pessoas,
      total: passeio.preco * pessoas,
      forma,
      estado,
      criada,
      historico,
      ...extra,
    };
    if (estado === "realizada" && momento(saida) < agora - 3 * DIA) r.repassada = momento(saida) + 2 * DIA;
    reservas.push(r);
    return r;
  };

  for (const p of passeios) {
    for (let d = -7; d <= 20; d++) {
      const data = somaDias(hoje, d);
      if (!p.dias.includes(diaDaSemana(data)) && !(data === foco && p.id === "escuna")) continue;
      for (const hora of p.horarios) {
        const s: Saida = { id: `${p.id}-${data}-${hora.replace(":", "")}`, passeioId: p.id, data, hora, vagas: p.vagas, status: "prevista", travas: [] };
        const fim = momento(s) + p.duracao * HORA;
        const passou = fim < agora;
        const naoSaiu = d < 0 && sorte() < 0.07;
        if (naoSaiu) {
          s.status = "cancelada";
          s.motivo = p.dependeDoMar ? "mar" : um<Motivo>(["chuva", "grupo", "guia"]);
        } else if (d < 0) s.status = "realizada";
        else if (passou) s.status = "realizada";
        // Quem já saiu não está mais à espera de decisão.
        else if (momento(s) < agora) s.status = "confirmada";
        else if (d <= 1 && !p.dependeDoMar && sorte() < 0.7) s.status = "confirmada";
        saidas.push(s);

        const vespera = d <= 1 ? 0.78 : d < 6 ? 0.5 : d < 12 ? 0.26 : 0.1;
        let meta = Math.round(p.vagas * Math.min(1, vespera * (0.55 + sorte() * 0.75)));
        // A saída das nove tem vinte turistas no dia em foco.
        if (data === foco && p.id === "escuna") meta = 18;
        if (d < 0) meta = Math.max(p.minimo, meta);
        while (meta > 0) {
          const q = Math.min(meta, 1 + Math.floor(sorte() * 4));
          const estado: EstadoReserva = s.status === "realizada" ? "realizada" : s.status === "cancelada" ? (sorte() < 0.6 ? "reembolsada" : "escolher") : "paga";
          nova(p, s, q, estado, s.motivo ? { motivo: s.motivo } : {});
          meta -= q;
        }
      }
    }
  }

  // Parte dos turistas das saídas paradas já escolheu outra data.
  const usadas = new Map<string, number>();
  for (const r of reservas) if (r.estado === "paga") usadas.set(r.saidaId, (usadas.get(r.saidaId) ?? 0) + r.pessoas);
  reservas.forEach((r, i) => {
    if (r.estado !== "escolher" || i % 2) return;
    const s = saidas.find((x) => x.passeioId === r.passeioId && x.status !== "cancelada" && x.data > foco && x.vagas - (usadas.get(x.id) ?? 0) >= r.pessoas + 4);
    if (!s) return;
    usadas.set(s.id, (usadas.get(s.id) ?? 0) + r.pessoas);
    const aviso = r.historico[r.historico.length - 1].quando;
    r.veioDe = r.saidaId;
    r.saidaId = s.id;
    r.estado = "remarcada";
    r.motivo = undefined;
    r.historico.push({ quando: Math.min(agora - 60000, aviso + 35 * 60000), texto: `Remarcado para ${diaMes(s.data)}, às ${s.hora}, sem pagar de novo`, tom: "ok" });
  });

  // As viagens de quem está usando o site: uma para o dia em foco, uma à espera de escolha e uma já feita.
  const escuna = passeios[0];
  const proxima = saidas.find((s) => s.passeioId === escuna.id && s.data === foco)!;
  const eu = { nome: "Renata Figueira", email: "renata.figueira@correio.example", celular: "(11) 90000-4821" };
  const minhas: string[] = [];
  minhas.push(nova(escuna, proxima, 2, "paga", { ...eu, codigo: "CA-3001" }).codigo);
  const parada = saidas.find((s) => s.status === "cancelada" && s.passeioId !== escuna.id);
  if (parada) minhas.push(nova(passeios.find((p) => p.id === parada.passeioId)!, parada, 2, "escolher", { ...eu, codigo: "CA-3002", motivo: parada.motivo }).codigo);
  const feita = saidas.find((s) => s.status === "realizada" && s.passeioId === "centro");
  if (feita) minhas.push(nova(passeios.find((p) => p.id === "centro")!, feita, 2, "realizada", { ...eu, codigo: "CA-3003" }).codigo);

  // Alguém está pagando a escuna do dia seguinte neste momento.
  const deAmanha = saidas.find((s) => s.passeioId === escuna.id && s.data === somaDias(foco, 1));
  if (deAmanha) deAmanha.travas.push({ id: "outra-pessoa", cliente: "outra pessoa", pessoas: 2, saidaId: deAmanha.id, ate: agora + 7 * 60000 });

  return { saidas, reservas, minhas };
}
