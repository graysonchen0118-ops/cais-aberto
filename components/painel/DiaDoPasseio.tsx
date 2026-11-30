"use client";

import { useEffect, useMemo, useState } from "react";
import { BellRing, Check, ChevronLeft, ChevronRight, CloudRain, Flag, LockKeyhole, Users, Waves, Wind, X } from "lucide-react";
import { Porto } from "@/components/three";
import { Botao, IconeTom, Janela, Selo, Vazio } from "@/components/ui";
import { useCais } from "@/lib/loja";
import { indice } from "@/lib/consulta";
import { condicoes, diaEmFoco } from "@/lib/mock/agenda";
import { ESTADO, MOTIVO, MOTIVOS, STATUS } from "@/lib/nomes";
import { ativa } from "@/lib/regras/reserva";
import type { Motivo, Saida } from "@/lib/tipos";
import { diaLocal, diaMes, maiuscula, momento, pessoas, quando, reais, rotuloDia, semanaLonga, somaDias, vagas as nVagas } from "@/lib/util";

const ICONE: Record<Motivo, typeof Waves> = { mar: Waves, chuva: CloudRain, grupo: Users, guia: Flag };

export default function DiaDoPasseio() {
  const { estado, confirmaSaida, cancelaSaida, concluiSaida, avisa } = useCais();
  const [dia, setDia] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [parando, setParando] = useState<Saida | null>(null);
  const [motivo, setMotivo] = useState<Motivo>("mar");

  const hoje = estado ? diaLocal(Date.now()) : "";
  useEffect(() => {
    if (!estado || dia) return;
    // Depois que a escuna das nove sai, a equipe já olha para o dia seguinte.
    const foco = diaEmFoco(estado.nasceu);
    setDia(foco >= hoje ? foco : hoje);
  }, [estado, dia, hoje]);

  const tempo = useMemo(() => (estado ? condicoes(diaEmFoco(estado.nasceu))[dia] : undefined), [estado, dia]);
  const dados = useMemo(() => {
    if (!estado || !dia) return null;
    const ix = indice(estado, Date.now());
    const saidas = estado.saidas
      .filter((s) => s.data === dia)
      .flatMap((s) => {
        const p = estado.passeios.find((x) => x.id === s.passeioId);
        return p ? [{ s, p, ocupadas: ix.vendidas(s), reservas: estado.reservas.filter((r) => r.saidaId === s.id) }] : [];
      })
      .sort((a, b) => momento(a.s) - momento(b.s) || b.ocupadas - a.ocupadas);
    return { saidas };
  }, [estado, dia]);

  useEffect(() => {
    if (!dados) return;
    if (sel && dados.saidas.some((x) => x.s.id === sel)) return;
    const primeira = dados.saidas.find((x) => x.p.dependeDoMar && x.s.status === "prevista" && x.p.id === "escuna") ?? dados.saidas.find((x) => x.s.status === "prevista") ?? dados.saidas[0];
    setSel(primeira?.s.id ?? null);
  }, [dados, sel]);

  if (!estado || !dados) return null;

  const { saidas } = dados;
  const mar = Math.min(1, Math.max(0.05, ((tempo?.ondas ?? 0.8) - 0.7) / 1.5));
  const alerta = (tempo?.ondas ?? 0) >= 1.6;
  const doMar = saidas.filter((x) => x.p.dependeDoMar);
  const pendentes = doMar.filter((x) => x.s.status === "prevista" && momento(x.s) > Date.now()).length;
  const gente = saidas.reduce((n, x) => n + (x.s.status === "cancelada" ? 0 : x.ocupadas), 0);
  const retido = saidas.reduce((n, x) => n + x.reservas.reduce((m, r) => (ativa(r) || r.estado === "escolher" ? m + r.total : m), 0), 0);
  const escolhendo = saidas.reduce((n, x) => n + x.reservas.filter((r) => r.estado === "escolher").length, 0);
  const atual = saidas.find((x) => x.s.id === sel);
  const respostas = atual ? respostasDe(atual.s) : null;

  function respostasDe(s: Saida) {
    if (s.status !== "cancelada") return null;
    const aqui = estado!.reservas.filter((r) => r.saidaId === s.id);
    const remarcou = estado!.reservas.filter((r) => r.veioDe === s.id).length;
    return { escolhendo: aqui.filter((r) => r.estado === "escolher").length, devolvidas: aqui.filter((r) => r.estado === "reembolsada").length, remarcou };
  }

  const aviso = parando ? saidas.find((x) => x.s.id === parando.id) : null;
  const avisados = aviso ? aviso.reservas.filter(ativa) : [];

  return (
    <div className="dia-painel">
      <div className="dia-barra">
        <div className="dia-troca">
          <button type="button" className="btn-icone" aria-label="Dia anterior" onClick={() => setDia(somaDias(dia, -1))} disabled={dia <= somaDias(hoje, -6)}>
            <ChevronLeft size={18} />
          </button>
          <b>
            {maiuscula(rotuloDia(dia, hoje))}
            <small>
              {semanaLonga(dia)}, {diaMes(dia)}
            </small>
          </b>
          <button type="button" className="btn-icone" aria-label="Próximo dia" onClick={() => setDia(somaDias(dia, 1))} disabled={dia >= somaDias(hoje, 19)}>
            <ChevronRight size={18} />
          </button>
        </div>
        {tempo ? (
          <ul className={`tempo ${alerta ? "alerta" : ""}`}>
            <li>
              <Waves size={18} aria-hidden="true" /> <b>{tempo.ondas.toFixed(1).replace(".", ",")} m</b> ondas
            </li>
            <li>
              <Wind size={18} aria-hidden="true" /> <b>{tempo.vento} km/h</b> vento
            </li>
            <li>
              <CloudRain size={18} aria-hidden="true" /> <b>{tempo.chuva} mm</b> chuva
            </li>
          </ul>
        ) : null}
      </div>

      {alerta && pendentes ? (
        <div className="faixa-alerta" role="status">
          <IconeTom tom="alerta" size={20} />
          <span>
            <b>Mar agitado.</b> {pendentes === 1 ? "Uma saída de mar precisa" : `${pendentes} saídas de mar precisam`} de decisão antes do embarque.
          </span>
        </div>
      ) : null}

      <div className="kpis">
        <div className="kpi">
          <small>Saídas</small>
          <b>{saidas.length}</b>
          <span>{saidas.filter((x) => x.s.status === "confirmada").length} confirmadas</span>
        </div>
        <div className="kpi">
          <small>Turistas</small>
          <b>{gente}</b>
          <span>com vaga neste dia</span>
        </div>
        <div className="kpi">
          <small>Retido</small>
          <b>{reais(retido)}</b>
          <span>até cada passeio acontecer</span>
        </div>
        <div className={`kpi ${escolhendo ? "quente" : ""}`}>
          <small>Escolhendo</small>
          <b>{escolhendo}</b>
          <span>{escolhendo === 1 ? "reserva aguarda" : "reservas aguardam"} o turista</span>
        </div>
      </div>

      <div className="porto-grade">
        <section className="bloco porto-bloco">
          <div className="porto-cena">
            {doMar.length ? <Porto barcos={doMar.slice(0, 7).map((x) => ({ id: x.s.id, status: x.s.status }))} ativo={sel} mar={mar} /> : null}
            <ul className="legenda sobre-cena">
              <li className="l-prevista">Prevista</li>
              <li className="l-confirmada">Confirmada</li>
              <li className="l-parada">Não sai</li>
              <li className="l-vendida">Realizada</li>
            </ul>
          </div>
          {atual ? (
            <div className="saida-atual" id="saida-atual">
              <div className="saida-atual-topo">
                <div>
                  <h2>{atual.p.nome}</h2>
                  <p>
                    {atual.s.hora} · {pessoas(atual.ocupadas)} de {nVagas(atual.s.vagas)} · mínimo de {atual.p.minimo}
                  </p>
                </div>
                <Selo tom={STATUS[atual.s.status].tom}>{STATUS[atual.s.status].nome}</Selo>
              </div>
              {atual.s.status === "prevista" || atual.s.status === "confirmada" ? (
                <div className="acoes" id="acoes-saida">
                  {atual.s.status === "prevista" ? (
                    <Botao
                      className="principal"
                      aoFazer={async () => {
                        await confirmaSaida(atual.s.id);
                        avisa("Saída confirmada e turistas avisados");
                      }}
                    >
                      <Check size={18} aria-hidden="true" /> Confirmar saída
                    </Botao>
                  ) : atual.s.data <= hoje ? (
                    <Botao
                      className="principal"
                      aoFazer={async () => {
                        await concluiSaida(atual.s.id);
                        avisa("Passeio realizado e repasse liberado");
                      }}
                    >
                      <Flag size={18} aria-hidden="true" /> Marcar como realizado
                    </Botao>
                  ) : null}
                  <button
                    type="button"
                    className="btn perigo"
                    onClick={() => {
                      setMotivo(atual.p.dependeDoMar ? "mar" : "chuva");
                      setParando(atual.s);
                    }}
                  >
                    <X size={18} aria-hidden="true" /> Não sai
                  </button>
                </div>
              ) : null}
              {respostas ? (
                <div className="respostas" id="respostas">
                  <p>
                    {MOTIVO[atual.s.motivo ?? "mar"].curto}. As respostas chegam aqui conforme cada turista escolhe.
                  </p>
                  <div className="respostas-numeros">
                    <span className="r-escolher">
                      <b>{respostas.escolhendo}</b> escolhendo
                    </span>
                    <span className="r-remarcou">
                      <b>{respostas.remarcou}</b> {respostas.remarcou === 1 ? "remarcou" : "remarcaram"}
                    </span>
                    <span className="r-volta">
                      <b>{respostas.devolvidas}</b> de volta
                    </span>
                  </div>
                </div>
              ) : null}
              <ul className="passageiros">
                {atual.reservas.slice(0, 8).map((r) => (
                  <li key={r.codigo}>
                    <span>
                      <b>{r.nome}</b>
                      <small>
                        {r.codigo} · {pessoas(r.pessoas)}
                      </small>
                    </span>
                    <Selo tom={ESTADO[r.estado].tom}>{ESTADO[r.estado].nome}</Selo>
                  </li>
                ))}
                {atual.reservas.length > 8 ? <li className="mais">e mais {atual.reservas.length - 8} reservas</li> : null}
                {!atual.reservas.length ? <li className="mais">Nenhuma reserva nesta saída.</li> : null}
              </ul>
            </div>
          ) : null}
        </section>

        <section className="bloco">
          <h2 className="bloco-titulo">Saídas do dia</h2>
          {saidas.length ? (
            <ul className="saidas-lista">
              {saidas.map(({ s, p, ocupadas }) => (
                <li key={s.id}>
                  <button type="button" id={`s-${s.id}`} className={`linha-saida ${s.id === sel ? "ativa" : ""} st-${s.status}`} aria-pressed={s.id === sel} onClick={() => setSel(s.id)}>
                    <span className="hora">{s.hora}</span>
                    <span className="linha-nome">
                      <b>{p.nome}</b>
                      <span className="barra" aria-hidden="true">
                        <i style={{ width: `${Math.min(100, (ocupadas / s.vagas) * 100)}%` }} />
                      </span>
                      <small>
                        {ocupadas} de {s.vagas}
                        {ocupadas < p.minimo && s.status === "prevista" ? `, faltam ${p.minimo - ocupadas} para o mínimo` : ""}
                      </small>
                    </span>
                    <Selo tom={STATUS[s.status].tom} icone={false}>
                      {STATUS[s.status].nome}
                    </Selo>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Vazio titulo="Nenhuma saída neste dia" texto="Escolha outro dia acima." />
          )}
          <h2 className="bloco-titulo">Agora há pouco</h2>
          <ul className="atividade">
            {estado.atividade.slice(0, 6).map((a) => (
              <li key={a.id} className={`h-${a.tom}`}>
                <IconeTom tom={a.tom} size={16} />
                <span>
                  {a.texto}
                  <small>{quando(a.quando)}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Janela aberta={Boolean(parando)} titulo="Esta saída não vai acontecer" aoFechar={() => setParando(null)} largura={620}>
        {aviso ? (
          <div id="janela-parar">
            <p className="janela-sub">
              {aviso.p.nome}, {aviso.s.hora}. Escolha o motivo que o turista vai ler.
            </p>
            <div className="motivos" role="radiogroup" aria-label="Motivo">
              {MOTIVOS.map((m) => {
                const I = ICONE[m];
                return (
                  <button key={m} type="button" role="radio" aria-checked={motivo === m} className={`motivo ${motivo === m ? "ativo" : ""}`} onClick={() => setMotivo(m)}>
                    <I size={19} aria-hidden="true" /> {MOTIVO[m].curto}
                  </button>
                );
              })}
            </div>
            <div className="previa">
              <small>O que chega ao celular</small>
              <p>
                Oi! {aviso.p.nome} das {aviso.s.hora} não vai sair, porque {MOTIVO[motivo].aviso}. Escolha em Minhas viagens: remarcar sem pagar de novo ou receber o valor de volta.
              </p>
            </div>
            <ul className="resumo-parada">
              <li>
                <BellRing size={18} aria-hidden="true" />
                <b>{avisados.length}</b> {avisados.length === 1 ? "reserva avisada" : "reservas avisadas"} ({pessoas(avisados.reduce((n, r) => n + r.pessoas, 0))})
              </li>
              <li>
                <LockKeyhole size={18} aria-hidden="true" />
                <b>{reais(avisados.reduce((n, r) => n + r.total, 0))}</b> continuam retidos
              </li>
            </ul>
            <Botao
              className="perigo grande"
              aoFazer={async () => {
                const n = await cancelaSaida(aviso.s.id, motivo);
                setParando(null);
                avisa(`${n} ${n === 1 ? "reserva avisada" : "reservas avisadas"}. Agora cada turista escolhe.`);
              }}
            >
              Avisar e parar a saída
            </Botao>
          </div>
        ) : null}
      </Janela>
    </div>
  );
}
