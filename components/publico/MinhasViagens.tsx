"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarSync, HandCoins, MapPin, Undo2 } from "lucide-react";
import { Botao, Foto, IconeTom, Janela, Selo, Skel, Vazio } from "@/components/ui";
import { useCais } from "@/lib/loja";
import { indice } from "@/lib/consulta";
import { ESTADO, FORMA, MOTIVO } from "@/lib/nomes";
import type { Reserva } from "@/lib/tipos";
import { diaLocal, diaMes, maiuscula, momento, pessoas, quando, reais, rotuloDia, semana, vagas as nVagas } from "@/lib/util";

export default function MinhasViagens() {
  const { estado, remarca, reembolsa, avisa } = useCais();
  const [remarcando, setRemarcando] = useState<Reserva | null>(null);
  const [devolvendo, setDevolvendo] = useState<Reserva | null>(null);
  const [nova, setNova] = useState("");

  const lista = useMemo(() => {
    if (!estado) return [];
    const ordem = { escolher: 0, paga: 1, remarcada: 1, reembolsada: 2, realizada: 3 };
    return estado.reservas
      .filter((r) => estado.minhas.includes(r.codigo))
      .flatMap((r) => {
        const s = estado.saidas.find((x) => x.id === r.saidaId);
        const p = estado.passeios.find((x) => x.id === r.passeioId);
        return s && p ? [{ r, s, p }] : [];
      })
      .sort((a, b) => {
        const grupo = ordem[a.r.estado] - ordem[b.r.estado];
        if (grupo) return grupo;
        // Entre as que esperam uma escolha, a notícia mais nova vem primeiro.
        if (a.r.estado === "escolher") return b.r.historico[b.r.historico.length - 1].quando - a.r.historico[a.r.historico.length - 1].quando;
        return momento(a.s) - momento(b.s);
      });
  }, [estado]);

  const opcoes = useMemo(() => {
    if (!estado || !remarcando) return [];
    const ix = indice(estado, Date.now());
    return ix
      .saidasDe(remarcando.passeioId)
      .filter((s) => ix.aberta(s) && ix.livres(s) >= remarcando.pessoas)
      .slice(0, 8)
      .map((s) => ({ s, livres: ix.livres(s) }));
  }, [estado, remarcando]);

  if (!estado)
    return (
      <main className="faixa pagina">
        <Skel h={40} w="40%" />
        <div className="viagens">
          <Skel h={220} r={20} />
          <Skel h={220} r={20} />
        </div>
      </main>
    );

  const hoje = diaLocal(Date.now());

  return (
    <main className="faixa pagina">
      <div className="pagina-topo">
        <h1>Minhas viagens</h1>
        <p>Olá, Renata. Aqui você vê cada reserva e decide o que fazer se o dia mudar.</p>
      </div>
      {lista.length ? (
        <div className="viagens">
          {lista.map(({ r, s, p }, i) => (
            <article key={r.codigo} id={`v-${r.codigo}`} className={`viagem e-${r.estado} entra`} style={{ animationDelay: `${i * 60}ms` }}>
              <Foto k={p.fotos[0]} w={520} h={420} className="viagem-foto" />
              <div className="viagem-corpo">
                <div className="viagem-topo">
                  <Selo tom={ESTADO[r.estado].tom}>{r.estado === "escolher" ? "Sua escolha" : ESTADO[r.estado].nome}</Selo>
                  <span className="codigo">{r.codigo}</span>
                </div>
                <h2>{p.nome}</h2>
                <p className="viagem-dados">
                  {maiuscula(rotuloDia(s.data, hoje))}, {s.hora} · {pessoas(r.pessoas)} · {reais(r.total)} no {FORMA[r.forma]}
                </p>
                {r.estado === "escolher" ? (
                  <div className="decisao">
                    <p>
                      <b>Esta saída não vai acontecer.</b> {maiuscula(MOTIVO[r.motivo ?? "mar"].aviso)}. O parceiro ainda não recebeu, então as duas opções continuam abertas.
                    </p>
                    <div className="decisao-botoes">
                      <button
                        type="button"
                        className="btn principal"
                        onClick={() => {
                          setNova("");
                          setRemarcando(r);
                        }}
                      >
                        <CalendarSync size={18} aria-hidden="true" /> Remarcar
                      </button>
                      <button type="button" className="btn contorno" onClick={() => setDevolvendo(r)}>
                        <Undo2 size={18} aria-hidden="true" /> Receber de volta
                      </button>
                    </div>
                  </div>
                ) : r.estado === "reembolsada" ? (
                  <p className="viagem-nota">
                    <HandCoins size={17} aria-hidden="true" /> {reais(r.total)} pelo mesmo meio de pagamento.
                  </p>
                ) : r.estado !== "realizada" ? (
                  <p className="viagem-nota">
                    <MapPin size={17} aria-hidden="true" /> {p.encontro}
                  </p>
                ) : null}
                <details className="linha-tempo">
                  <summary>Histórico</summary>
                  <ol>
                    {r.historico.map((h, k) => (
                      <li key={k} className={`h-${h.tom}`}>
                        <IconeTom tom={h.tom} size={15} />
                        <span>
                          {h.texto}
                          <small>{quando(h.quando)}</small>
                        </span>
                      </li>
                    ))}
                  </ol>
                </details>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Vazio titulo="Você ainda não tem viagens" texto="Escolha um passeio, e ele aparece aqui assim que o pagamento for confirmado.">
          <Link href="/passeios" className="btn principal">
            Ver passeios
          </Link>
        </Vazio>
      )}

      <Janela aberta={Boolean(remarcando)} titulo="Escolha a nova data" aoFechar={() => setRemarcando(null)} largura={560}>
        {opcoes.length ? (
          <>
            <p className="janela-sub">Só aparecem datas com vaga para {pessoas(remarcando?.pessoas ?? 1)}. Você não paga de novo.</p>
            <div className="novas-datas" role="radiogroup" aria-label="Novas datas">
              {opcoes.map(({ s, livres }) => (
                <button key={s.id} type="button" role="radio" aria-checked={nova === s.id} className={`nova-data ${nova === s.id ? "ativa" : ""}`} onClick={() => setNova(s.id)}>
                  <small>{semana(s.data)}</small>
                  <b>{diaMes(s.data)}</b>
                  <span>{s.hora}</span>
                  <em>{nVagas(livres)}</em>
                </button>
              ))}
            </div>
            <Botao
              className="principal grande"
              disabled={!nova}
              aoFazer={async () => {
                if (!remarcando) return;
                const deu = await remarca(remarcando.codigo, nova);
                avisa(deu ? "Remarcado, sem novo pagamento" : "Essa data acabou de lotar. Escolha outra.", deu ? "ok" : "alerta");
                if (deu) setRemarcando(null);
                else setNova("");
              }}
            >
              Confirmar nova data
            </Botao>
          </>
        ) : (
          <Vazio titulo="Sem datas com vaga" texto="Você ainda pode receber o valor de volta." />
        )}
      </Janela>

      <Janela aberta={Boolean(devolvendo)} titulo="Receber o valor de volta" aoFechar={() => setDevolvendo(null)} largura={460}>
        <p className="janela-sub">
          {reais(devolvendo?.total ?? 0)} voltam por {devolvendo ? FORMA[devolvendo.forma] : ""}, e a reserva {devolvendo?.codigo} é encerrada.
        </p>
        <div className="decisao-botoes">
          <Botao
            className="principal"
            aoFazer={async () => {
              if (!devolvendo) return;
              await reembolsa(devolvendo.codigo);
              avisa("Reembolso solicitado");
              setDevolvendo(null);
            }}
          >
            Confirmar reembolso
          </Botao>
          <button type="button" className="btn fantasma" onClick={() => setDevolvendo(null)}>
            Voltar
          </button>
        </div>
      </Janela>
    </main>
  );
}
