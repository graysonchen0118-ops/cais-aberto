"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Evento, Forma, Motivo, Passeio, Reserva, Saida, Toast, Tom, Trava } from "./tipos";
import { cria } from "./mock/agenda";
import { PASSEIOS } from "./mock/passeios";
import { MOTIVO } from "./nomes";
import { segurar, vagasLivres } from "./regras/vagas";
import { ativa, cancelarPasseio, concluirPasseio, reembolsar, remarcar } from "./regras/reserva";
import { podeRepassar } from "./regras/repasse";
import { diaMes, espera, momento, pessoas as nPessoas, reais, slugDe, vagas as nVagas } from "./util";

export interface Atividade extends Evento {
  id: number;
  saidaId?: string;
}

export interface Estado {
  nasceu: number;
  passeios: Passeio[];
  saidas: Saida[];
  reservas: Reserva[];
  minhas: string[];
  atividade: Atividade[];
  n: number;
}

export type DadosPasseio = Pick<Passeio, "nome" | "resumo" | "categoria" | "parceiroId" | "preco" | "duracao" | "vagas" | "minimo" | "encontro" | "dependeDoMar"> & { hora: string };

interface Loja {
  estado: Estado | null;
  toasts: Toast[];
  avisa: (texto: string, tom?: Tom) => void;
  fechaToast: (id: number) => void;
  pedeVaga: (saidaId: string, pessoas: number) => Promise<Trava | null>;
  soltaVaga: (travaId: string) => void;
  paga: (travaId: string, dados: { nome: string; email: string; celular: string; forma: Forma }) => Promise<Reserva | null>;
  confirmaSaida: (saidaId: string) => Promise<void>;
  cancelaSaida: (saidaId: string, motivo: Motivo) => Promise<number>;
  concluiSaida: (saidaId: string) => Promise<void>;
  remarca: (codigo: string, novaId: string) => Promise<boolean>;
  reembolsa: (codigo: string) => Promise<void>;
  repassa: (codigos: string[]) => Promise<number>;
  salvaPasseio: (dados: DadosPasseio, id?: string) => Promise<Passeio>;
  alternaPasseio: (id: string) => Promise<void>;
  excluiPasseio: (id: string) => Promise<boolean>;
  reinicia: () => void;
}

const CHAVE = "cais-aberto-2";
const VALIDADE = 18 * 3600000;
const Ctx = createContext<Loja | null>(null);

function inicial(): Estado {
  const agora = Date.now();
  const passeios = PASSEIOS.map((p) => ({ ...p }));
  const { saidas, reservas, minhas } = cria(agora, passeios);
  const ultimas = [...reservas].sort((a, b) => b.criada - a.criada).slice(0, 9);
  const atividade = ultimas.map((r, i) => {
    const p = passeios.find((x) => x.id === r.passeioId)!;
    return { id: -i - 1, quando: r.criada, tom: "ok" as const, texto: `${r.nome} reservou ${p.nome} para ${nPessoas(r.pessoas)}` };
  });
  return { nasceu: agora, passeios, saidas, reservas, minhas, atividade, n: 5001 };
}

export function Provedor({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  // A versão mais nova fica aqui: duas ações quase juntas sempre enxergam uma à outra.
  const atual = useRef<Estado | null>(null);
  const contador = useRef(1);

  useEffect(() => {
    const le = (bruto: string | null) => {
      try {
        const e = bruto ? (JSON.parse(bruto) as Estado) : null;
        return e && Date.now() - e.nasceu < VALIDADE ? e : null;
      } catch {
        return null;
      }
    };
    let guardado: Estado | null = null;
    try {
      guardado = le(localStorage.getItem(CHAVE));
    } catch {
      guardado = null;
    }
    const t = setTimeout(() => {
      atual.current = guardado ?? inicial();
      setEstado(atual.current);
    }, 420);
    const outraAba = (ev: StorageEvent) => {
      if (ev.key !== CHAVE) return;
      const e = le(ev.newValue);
      if (e) {
        atual.current = e;
        setEstado(e);
      }
    };
    window.addEventListener("storage", outraAba);
    return () => {
      clearTimeout(t);
      window.removeEventListener("storage", outraAba);
    };
  }, []);

  const muda = useCallback((fn: (e: Estado) => Estado) => {
    if (!atual.current) return;
    atual.current = fn(atual.current);
    setEstado(atual.current);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(atual.current));
    } catch {
      // Sem espaço ou em aba privada: o site segue funcionando só nesta visita.
    }
  }, []);

  const fechaToast = useCallback((id: number) => setToasts((l) => l.filter((t) => t.id !== id)), []);
  const avisa = useCallback(
    (texto: string, tom: Tom = "ok") => {
      const id = contador.current++;
      setToasts((l) => [...l.slice(-2), { id, texto, tom }]);
      setTimeout(() => fechaToast(id), 5200);
    },
    [fechaToast],
  );

  const acoes = useMemo(() => {
    const le = () => atual.current!;
    // As respostas dos outros turistas chegam aos poucos, como chegariam pelo celular.
    const respostas = (saidaId: string) => {
      const fila = le().reservas.filter((r) => r.saidaId === saidaId && r.estado === "escolher" && !le().minhas.includes(r.codigo)).slice(0, 8);
      fila.forEach((r, i) => setTimeout(() => void (i % 3 === 2 ? acao.reembolsa(r.codigo) : remarcaNaPrimeira(r.codigo)), 2600 + i * 2300));
    };
    const remarcaNaPrimeira = async (codigo: string) => {
      const e = le();
      const agora = Date.now();
      const r = e.reservas.find((x) => x.codigo === codigo);
      if (!r || r.estado !== "escolher") return;
      const s = e.saidas
        .filter((x) => x.passeioId === r.passeioId && (x.status === "prevista" || x.status === "confirmada") && momento(x) > agora && vagasLivres(x, e.reservas, agora) >= r.pessoas + 2)
        .sort((a, b) => momento(a) - momento(b))[0];
      if (s) await acao.remarca(codigo, s.id);
      else await acao.reembolsa(codigo);
    };
    const nota = (e: Estado, texto: string, tom: Tom, saidaId?: string): Estado => ({
      ...e,
      n: e.n + 1,
      atividade: [{ id: e.n, quando: Date.now(), texto, tom, saidaId }, ...e.atividade].slice(0, 60),
    });
    const anota = (r: Reserva, texto: string, tom: Tom): Reserva => ({ ...r, historico: [...r.historico, { quando: Date.now(), texto, tom }] });
    const nomeDe = (e: Estado, saida: Saida) => e.passeios.find((p) => p.id === saida.passeioId)?.nome ?? "Passeio";

    const acao = {
      pedeVaga: async (saidaId: string, pessoas: number) => {
        await espera(650);
        let trava: Trava | null = null;
        muda((e) => {
          const agora = Date.now();
          const saida = e.saidas.find((s) => s.id === saidaId);
          if (!saida) return e;
          const livres = vagasLivres(saida, e.reservas, agora);
          trava = segurar(saida, livres, { id: `tr-${e.n}`, cliente: "você", pessoas }, agora);
          if (!trava) return e;
          const nova = trava;
          return {
            ...e,
            n: e.n + 1,
            saidas: e.saidas.map((s) => (s.id === saidaId ? { ...s, travas: [...s.travas.filter((t) => t.ate > agora), nova] } : s)),
          };
        });
        return trava as Trava | null;
      },
      soltaVaga: (travaId: string) => {
        muda((e) => ({ ...e, saidas: e.saidas.map((s) => (s.travas.some((t) => t.id === travaId) ? { ...s, travas: s.travas.filter((t) => t.id !== travaId) } : s)) }));
      },
      paga: async (travaId: string, d: { nome: string; email: string; celular: string; forma: Forma }) => {
        await espera(1300);
        let feita: Reserva | null = null;
        muda((e) => {
          const agora = Date.now();
          const saida = e.saidas.find((s) => s.travas.some((t) => t.id === travaId && t.ate > agora));
          const trava = saida?.travas.find((t) => t.id === travaId);
          const passeio = e.passeios.find((p) => p.id === saida?.passeioId);
          if (!saida || !trava || !passeio || saida.status === "cancelada") return e;
          const nova: Reserva = {
            codigo: `CA-${e.n}`,
            passeioId: passeio.id,
            saidaId: saida.id,
            ...d,
            pessoas: trava.pessoas,
            total: passeio.preco * trava.pessoas,
            estado: "paga",
            criada: agora,
            historico: [{ quando: agora, texto: "Pagamento confirmado e vaga garantida", tom: "ok" }],
          };
          feita = nova;
          return nota(
            {
              ...e,
              reservas: [nova, ...e.reservas],
              minhas: [nova.codigo, ...e.minhas],
              saidas: e.saidas.map((s) => (s.id === saida.id ? { ...s, travas: s.travas.filter((t) => t.id !== travaId) } : s)),
            },
            `${d.nome} reservou ${passeio.nome} para ${nPessoas(trava.pessoas)}`,
            "ok",
            saida.id,
          );
        });
        return feita as Reserva | null;
      },
      confirmaSaida: async (saidaId: string) => {
        await espera(600);
        muda((e) => {
          const s = e.saidas.find((x) => x.id === saidaId);
          if (!s || s.status !== "prevista") return e;
          const avisados = e.reservas.filter((r) => r.saidaId === saidaId && ativa(r)).length;
          return nota(
            {
              ...e,
              saidas: e.saidas.map((x) => (x.id === saidaId ? { ...x, status: "confirmada" } : x)),
              reservas: e.reservas.map((r) => (r.saidaId === saidaId && ativa(r) ? anota(r, "Saída confirmada pela equipe", "ok") : r)),
            },
            `${nomeDe(e, s)} das ${s.hora} confirmado: ${avisados} ${avisados === 1 ? "reserva avisada" : "reservas avisadas"}`,
            "ok",
            saidaId,
          );
        });
      },
      cancelaSaida: async (saidaId: string, motivo: Motivo) => {
        await espera(900);
        let avisadas = 0;
        muda((e) => {
          const s = e.saidas.find((x) => x.id === saidaId);
          if (!s || s.status === "cancelada" || s.status === "realizada") return e;
          const antes = new Set(e.reservas.filter((r) => r.saidaId === saidaId && ativa(r)).map((r) => r.codigo));
          avisadas = antes.size;
          const reservas = cancelarPasseio(s, e.reservas, motivo).map((r) => (antes.has(r.codigo) ? anota(r, `A saída não vai acontecer: ${MOTIVO[motivo].aviso}`, "alerta") : r));
          return nota(
            { ...e, reservas, saidas: e.saidas.map((x) => (x.id === saidaId ? { ...x, status: "cancelada", motivo, travas: [] } : x)) },
            `${nomeDe(e, s)} das ${s.hora} não sai (${MOTIVO[motivo].curto.toLowerCase()}): ${avisadas} ${avisadas === 1 ? "reserva avisada" : "reservas avisadas"}`,
            "alerta",
            saidaId,
          );
        });
        if (avisadas) respostas(saidaId);
        return avisadas;
      },
      concluiSaida: async (saidaId: string) => {
        await espera(700);
        muda((e) => {
          const s = e.saidas.find((x) => x.id === saidaId);
          if (!s || s.status !== "confirmada") return e;
          const antes = new Set(e.reservas.filter((r) => r.saidaId === saidaId && ativa(r)).map((r) => r.codigo));
          const reservas = concluirPasseio(s, e.reservas).map((r) => (antes.has(r.codigo) ? anota(r, "Passeio realizado, repasse liberado para o parceiro", "ok") : r));
          return nota({ ...e, reservas, saidas: e.saidas.map((x) => (x.id === saidaId ? { ...x, status: "realizada" } : x)) }, `${nomeDe(e, s)} das ${s.hora} realizado: repasse liberado`, "ok", saidaId);
        });
      },
      remarca: async (codigo: string, novaId: string) => {
        await espera(800);
        let deu = false;
        muda((e) => {
          const r = e.reservas.find((x) => x.codigo === codigo);
          const nova = e.saidas.find((s) => s.id === novaId);
          const agora = Date.now();
          if (!r || !nova || r.estado !== "escolher" || nova.passeioId !== r.passeioId || nova.status === "cancelada" || nova.status === "realizada" || momento(nova) <= agora) return e;
          if (vagasLivres(nova, e.reservas, agora) < r.pessoas) return e;
          deu = true;
          const feita = anota(remarcar(r, nova), `Remarcado para ${diaMes(nova.data)}, às ${nova.hora}, sem pagar de novo`, "ok");
          return nota({ ...e, reservas: e.reservas.map((x) => (x.codigo === codigo ? feita : x)) }, `${r.nome} remarcou ${nomeDe(e, nova)} para ${diaMes(nova.data)}`, "info", novaId);
        });
        return deu;
      },
      reembolsa: async (codigo: string) => {
        await espera(800);
        muda((e) => {
          const r = e.reservas.find((x) => x.codigo === codigo);
          if (!r || r.estado !== "escolher") return e;
          const feita = anota(reembolsar(r), `Reembolso de ${reais(r.total)} solicitado pelo mesmo meio de pagamento`, "info");
          return nota({ ...e, reservas: e.reservas.map((x) => (x.codigo === codigo ? feita : x)) }, `${r.nome} escolheu receber ${reais(r.total)} de volta`, "info", r.saidaId);
        });
      },
      repassa: async (codigos: string[]) => {
        await espera(900);
        let feitos = 0;
        muda((e) => {
          const alvo = new Set(codigos);
          const agora = Date.now();
          const reservas = e.reservas.map((r) => {
            const s = e.saidas.find((x) => x.id === r.saidaId);
            if (!alvo.has(r.codigo) || r.repassada || !s || !podeRepassar(s, r)) return r;
            feitos++;
            return anota({ ...r, repassada: agora }, "Repasse enviado ao parceiro", "ok");
          });
          return feitos ? nota({ ...e, reservas }, `${feitos} ${feitos === 1 ? "repasse enviado" : "repasses enviados"} aos parceiros`, "ok") : e;
        });
        return feitos;
      },
      salvaPasseio: async (d: DadosPasseio, id?: string) => {
        await espera(700);
        const { hora, ...campos } = d;
        let salvo: Passeio | null = null;
        muda((e) => {
          const antes = e.passeios.find((p) => p.id === id);
          if (antes) {
            // A nova capacidade vale para as saídas futuras, sem ficar abaixo do que já foi vendido.
            const agora = Date.now();
            const p = { ...antes, ...campos };
            salvo = p;
            return nota(
              {
                ...e,
                passeios: e.passeios.map((x) => (x.id === antes.id ? p : x)),
                saidas: e.saidas.map((s) => {
                  if (s.passeioId !== p.id || momento(s) < agora) return s;
                  const usadas = s.vagas - vagasLivres(s, e.reservas, agora);
                  return { ...s, vagas: Math.max(usadas, p.vagas) };
                }),
              },
              `${p.nome} atualizado`,
              "info",
            );
          }
          const novoId = `t-${e.n}`;
          const base = slugDe(campos.nome) || novoId;
          const modelo = e.passeios.find((p) => p.categoria === campos.categoria) ?? e.passeios[0];
          const p: Passeio = {
            ...campos,
            id: novoId,
            slug: e.passeios.some((x) => x.slug === base) ? `${base}-${e.n}` : base,
            descricao: campos.resumo,
            horarios: [hora],
            dias: [0, 1, 2, 3, 4, 5, 6],
            dificuldade: "leve",
            inclui: ["Guia do parceiro", "Seguro do passeio"],
            levar: ["Roupa confortável", "Água"],
            fotos: modelo.fotos,
            ativo: true,
          };
          salvo = p;
          const dias = [...new Set(e.saidas.map((s) => s.data))].sort().filter((dia) => momento({ data: dia, hora }) > Date.now());
          const saidas = dias.map((data): Saida => ({ id: `${p.id}-${data}-${hora.replace(":", "")}`, passeioId: p.id, data, hora, vagas: p.vagas, status: "prevista", travas: [] }));
          return nota({ ...e, passeios: [p, ...e.passeios], saidas: [...e.saidas, ...saidas] }, `${p.nome} publicado com ${saidas.length} saídas de ${nVagas(p.vagas)}`, "ok");
        });
        return salvo as unknown as Passeio;
      },
      alternaPasseio: async (id: string) => {
        await espera(450);
        muda((e) => {
          const p = e.passeios.find((x) => x.id === id);
          if (!p) return e;
          return nota({ ...e, passeios: e.passeios.map((x) => (x.id === id ? { ...x, ativo: !x.ativo } : x)) }, `${p.nome} ${p.ativo ? "pausado" : "publicado de novo"}`, "info");
        });
      },
      excluiPasseio: async (id: string) => {
        await espera(600);
        // Passeio com reserva em aberto não some: o turista ficaria sem o caminho de volta.
        if (le().reservas.some((r) => r.passeioId === id && (ativa(r) || r.estado === "escolher"))) return false;
        muda((e) => {
          const p = e.passeios.find((x) => x.id === id);
          if (!p) return e;
          const temHistorico = e.reservas.some((r) => r.passeioId === id);
          return nota(
            {
              ...e,
              passeios: temHistorico ? e.passeios.map((x) => (x.id === id ? { ...x, ativo: false } : x)) : e.passeios.filter((x) => x.id !== id),
              saidas: temHistorico ? e.saidas : e.saidas.filter((s) => s.passeioId !== id),
            },
            `${p.nome} ${temHistorico ? "pausado, porque tem histórico de reservas" : "excluído"}`,
            "info",
          );
        });
        return true;
      },
      reinicia: () => {
        atual.current = inicial();
        setEstado(atual.current);
        try {
          localStorage.removeItem(CHAVE);
        } catch {
          // Nada guardado, nada a apagar.
        }
      },
    };
    return acao;
  }, [muda]);

  const valor = useMemo<Loja>(() => ({ estado, toasts, avisa, fechaToast, ...acoes }), [estado, toasts, avisa, fechaToast, acoes]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useCais() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCais precisa do Provedor");
  return c;
}

/** Relógio de um segundo, só depois de montar no navegador. */
export function useAgora(ms = 1000) {
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    setAgora(Date.now());
    const t = setInterval(() => setAgora(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return agora;
}
