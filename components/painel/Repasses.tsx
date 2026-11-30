"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, LockKeyhole, Undo2, Unlock } from "lucide-react";
import { Botao, Foto, Paginas, Vazio } from "@/components/ui";
import { useCais } from "@/lib/loja";
import { PARCEIROS } from "@/lib/mock/parceiros";
import { situacao, valorDoParceiro, type SituacaoRepasse } from "@/lib/regras/repasse";
import { diaLocal, diaMes, maiuscula, momento, reais, rotuloDia } from "@/lib/util";

const NOME: Record<SituacaoRepasse, string> = { retido: "Retido", liberado: "Liberado", pago: "Repassado", devolvido: "Devolvido" };
const ICONE = { retido: LockKeyhole, liberado: Unlock, pago: CheckCircle2, devolvido: Undo2 };
const ORDEM: SituacaoRepasse[] = ["retido", "liberado", "pago", "devolvido"];
const POR_PAGINA = 10;

export default function Repasses() {
  const { estado, repassa, avisa } = useCais();
  const [filtro, setFiltro] = useState<SituacaoRepasse>("retido");
  const [quem, setQuem] = useState("");
  const [pagina, setPagina] = useState(1);

  const linhas = useMemo(() => {
    if (!estado) return [];
    const saidas = new Map(estado.saidas.map((s) => [s.id, s]));
    const passeios = new Map(estado.passeios.map((p) => [p.id, p]));
    return estado.reservas.flatMap((r) => {
      const s = saidas.get(r.saidaId);
      const p = passeios.get(r.passeioId);
      const parceiro = PARCEIROS.find((x) => x.id === p?.parceiroId);
      return s && p && parceiro ? [{ r, s, p, parceiro, sit: situacao(s, r), valor: valorDoParceiro(r, parceiro) }] : [];
    });
  }, [estado]);

  if (!estado) return null;
  const hoje = diaLocal(Date.now());
  const soma = (f: (l: (typeof linhas)[0]) => boolean) => linhas.reduce((n, l) => (f(l) ? n + (l.sit === "devolvido" ? l.r.total : l.valor) : n), 0);
  const filtradas = linhas
    .filter((l) => l.sit === filtro && (!quem || l.parceiro.id === quem))
    .sort((a, b) => (filtro === "retido" ? momento(a.s) - momento(b.s) : momento(b.s) - momento(a.s)));
  const total = Math.ceil(filtradas.length / POR_PAGINA);
  const vista = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const muda = (f: SituacaoRepasse) => {
    setFiltro(f);
    setPagina(1);
  };

  return (
    <div className="repasses">
      <div className="kpis" id="kpis-repasse">
        {ORDEM.map((k) => {
          const I = ICONE[k];
          return (
            <button key={k} type="button" className={`kpi kpi-botao k-${k} ${filtro === k ? "ativo" : ""}`} aria-pressed={filtro === k} onClick={() => muda(k)}>
              <small>
                <I size={16} aria-hidden="true" /> {NOME[k]}
              </small>
              <b>{reais(Math.round(soma((l) => l.sit === k)))}</b>
              <span>{linhas.filter((l) => l.sit === k).length} reservas</span>
            </button>
          );
        })}
      </div>

      <div className="regra-repasse" id="regra-repasse">
        <LockKeyhole size={22} aria-hidden="true" />
        <p>
          <b>O parceiro só recebe quando o passeio acontece.</b> Se a saída é cancelada, o valor continua retido até o turista escolher.
        </p>
      </div>

      <div className="parceiros-grade">
        {PARCEIROS.map((x) => {
          const livre = linhas.filter((l) => l.parceiro.id === x.id && l.sit === "liberado");
          const preso = soma((l) => l.parceiro.id === x.id && l.sit === "retido");
          const valor = livre.reduce((n, l) => n + l.valor, 0);
          return (
            <article key={x.id} className={`parceiro ${quem === x.id ? "ativo" : ""}`}>
              <button
                type="button"
                className="parceiro-topo"
                aria-pressed={quem === x.id}
                onClick={() => {
                  setQuem(quem === x.id ? "" : x.id);
                  setPagina(1);
                }}
              >
                <Foto k={x.foto} w={88} h={88} className="retrato mini" alt={`Retrato de ${x.pessoa}`} />
                <span>
                  <b>{x.nome}</b>
                  <small>{reais(Math.round(preso))} retidos</small>
                </span>
              </button>
              <Botao
                className={valor ? "principal pequeno" : "contorno pequeno"}
                disabled={!valor}
                aoFazer={async () => {
                  const n = await repassa(livre.map((l) => l.r.codigo));
                  avisa(`${n} ${n === 1 ? "repasse enviado" : "repasses enviados"} para ${x.nome}`);
                }}
              >
                {valor ? `Repassar ${reais(Math.round(valor))}` : "Nada liberado"}
              </Botao>
            </article>
          );
        })}
      </div>

      <div className="bloco lista-painel">
        <h2 className="bloco-titulo">
          {NOME[filtro]}
          {quem ? ` · ${PARCEIROS.find((x) => x.id === quem)!.nome}` : ""}
        </h2>
        {vista.length ? (
          <div className="tabela-caixa">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Reserva</th>
                  <th>Parceiro</th>
                  <th>Saída</th>
                  <th className="num">Valor</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {vista.map((l) => {
                  const I = ICONE[l.sit];
                  return (
                    <tr key={l.r.codigo}>
                      <td data-t="Reserva">
                        {l.r.codigo}
                        <small>{l.r.nome}</small>
                      </td>
                      <td data-t="Parceiro">{l.parceiro.nome}</td>
                      <td data-t="Saída">
                        {l.p.nome}
                        <small>
                          {maiuscula(rotuloDia(l.s.data, hoje))}, {l.s.hora}
                        </small>
                      </td>
                      <td data-t="Valor" className="num">
                        {reais(l.sit === "devolvido" ? l.r.total : l.valor)}
                      </td>
                      <td data-t="Situação">
                        <span className={`sit k-${l.sit}`}>
                          <I size={15} aria-hidden="true" />
                          {l.sit === "retido" ? (l.r.estado === "escolher" ? "Esperando o turista" : `Até ${diaMes(l.s.data)}`) : NOME[l.sit]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Vazio titulo="Nada por aqui" texto="Não há valores nesta situação." />
        )}
        <Paginas pagina={pagina} total={total} aoIr={setPagina} />
      </div>
    </div>
  );
}
