"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Clock, Footprints, LockKeyhole, MapPin, ShieldCheck, Users, Waves } from "lucide-react";
import { Vagas } from "@/components/three";
import { Botao, Contador, Foto, Selo, Skel, Vazio } from "@/components/ui";
import { useAgora, useCais } from "@/lib/loja";
import { indice } from "@/lib/consulta";
import { DEZ_MINUTOS, seguras } from "@/lib/regras/vagas";
import { CATEGORIA, DIFICULDADE, MOTIVO } from "@/lib/nomes";
import { PARCEIROS } from "@/lib/mock/parceiros";
import { diaLocal, diaMes, duracao, maiuscula, momento, reais, relogio, rotuloDia, semana, vagas as nVagas } from "@/lib/util";

export default function Detalhe({ slug }: { slug: string }) {
  const { estado, pedeVaga, soltaVaga, avisa } = useCais();
  const rota = useRouter();
  const params = useSearchParams();
  const agora = useAgora();
  const [saidaId, setSaidaId] = useState("");
  const [gente, setGente] = useState(() => Math.min(10, Math.max(1, Number(params.get("pessoas")) || 2)));
  const [foto, setFoto] = useState(0);

  const p = estado?.passeios.find((x) => x.slug === slug);
  const ix = useMemo(() => (estado ? indice(estado, Date.now()) : null), [estado]);
  const opcoes = useMemo(() => {
    if (!p || !ix) return [];
    const t = Date.now();
    return ix.saidasDe(p.id).filter((s) => momento(s) > t).slice(0, 12);
  }, [p, ix]);

  useEffect(() => {
    if (!opcoes.length || opcoes.some((s) => s.id === saidaId)) return;
    const dia = params.get("dia");
    const boa = opcoes.find((s) => s.status !== "cancelada" && (!dia || s.data === dia) && ix!.livres(s) >= gente) ?? opcoes.find((s) => s.status !== "cancelada") ?? opcoes[0];
    setSaidaId(boa.id);
  }, [opcoes, saidaId, params, ix, gente]);

  if (!estado || !agora || !ix)
    return (
      <main className="faixa pagina">
        <Skel h={40} w="50%" />
        <div className="detalhe">
          <Skel h={420} r={20} />
          <Skel h={420} r={20} />
        </div>
      </main>
    );
  if (!p || !p.ativo)
    return (
      <main className="faixa pagina">
        <Vazio titulo="Este passeio não está publicado" texto="Ele pode ter sido pausado pela equipe.">
          <Link href="/passeios" className="btn principal">
            Ver outros passeios
          </Link>
        </Vazio>
      </main>
    );

  const parceiro = PARCEIROS.find((x) => x.id === p.parceiroId)!;
  const hoje = diaLocal(agora);
  const saida = opcoes.find((s) => s.id === saidaId);
  const trava = saida?.travas.find((t) => t.cliente === "você" && t.ate > agora);
  const vendidas = saida ? ix.vendidas(saida) : 0;
  const presas = saida ? seguras(saida, agora) - (trava?.pessoas ?? 0) : 0;
  const livres = saida ? Math.max(0, saida.vagas - vendidas - presas - (trava?.pessoas ?? 0)) : 0;
  const parada = saida?.status === "cancelada";
  const pedido = trava?.pessoas ?? gente;

  const guarda = async () => {
    if (!saida) return;
    const t = await pedeVaga(saida.id, gente);
    if (t) {
      avisa(`${nVagas(t.pessoas)} ${t.pessoas === 1 ? "guardada" : "guardadas"} por dez minutos`);
    } else avisa("Alguém reservou antes. Veja as vagas que sobraram.", "alerta");
  };

  return (
    <main className="faixa pagina">
      <Link href="/passeios" className="volta">
        <ArrowLeft size={17} aria-hidden="true" /> Todos os passeios
      </Link>
      <div className="pagina-topo">
        <span className="sobre">{CATEGORIA[p.categoria]}</span>
        <h1>{p.nome}</h1>
        <p>{p.resumo}</p>
      </div>

      <div className="detalhe">
        <div className="detalhe-info">
          <div className="galeria">
            <div className="galeria-grande" key={foto}>
              <Foto k={p.fotos[foto] ?? p.fotos[0]} w={1100} h={720} prioridade />
            </div>
            <div className="galeria-fila">
              {p.fotos.map((k, i) => (
                <button key={`${k}-${i}`} type="button" className={i === foto ? "ativa" : ""} aria-label={`Foto ${i + 1}`} aria-pressed={i === foto} onClick={() => setFoto(i)}>
                  <Foto k={k} w={260} h={180} alt="" />
                </button>
              ))}
            </div>
          </div>
          <ul className="fatos">
            <li>
              <Clock size={19} aria-hidden="true" /> {duracao(p.duracao)}
            </li>
            <li>
              <Users size={19} aria-hidden="true" /> De {p.minimo} a {p.vagas} pessoas
            </li>
            <li>
              <Footprints size={19} aria-hidden="true" /> {DIFICULDADE[p.dificuldade]}
            </li>
            <li>
              <MapPin size={19} aria-hidden="true" /> {p.encontro}
            </li>
          </ul>
          <p className="texto-longo">{p.descricao}</p>
          <div className="duas-listas">
            <div>
              <h3>Incluído</h3>
              <ul className="lista-check">
                {p.inclui.map((x) => (
                  <li key={x}>
                    <Check size={17} aria-hidden="true" /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>O que levar</h3>
              <ul className="lista-check">
                {p.levar.map((x) => (
                  <li key={x}>
                    <Check size={17} aria-hidden="true" /> {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="regra-dia">
            {p.dependeDoMar ? <Waves size={22} aria-hidden="true" /> : <ShieldCheck size={22} aria-hidden="true" />}
            <div>
              <b>{p.dependeDoMar ? "Este passeio depende do mar" : "E se o passeio não sair?"}</b>
              <p>A equipe avisa todas as reservas da saída ao mesmo tempo. Você escolhe entre remarcar sem pagar de novo ou receber o valor de volta.</p>
            </div>
          </div>
          <div className="pessoa simples">
            <Foto k={parceiro.foto} w={176} h={176} className="retrato" alt={`Retrato de ${parceiro.pessoa}`} />
            <div>
              <b>{parceiro.pessoa}</b>
              <small>
                {parceiro.nome} · {parceiro.papel}
              </small>
              <p>{parceiro.frase}</p>
            </div>
          </div>
        </div>

        <section className="reserva" aria-label="Escolha da data e das vagas">
          <div className="reserva-preco">
            <span>
              <b>{reais(p.preco)}</b> por pessoa
            </span>
            {saida && !parada ? <Selo tom={livres + (trava?.pessoas ?? 0) <= 4 ? "alerta" : "ok"}>{nVagas(livres)} agora</Selo> : null}
          </div>

          {opcoes.length ? (
            <div className="saidas" role="radiogroup" aria-label="Saídas">
              {opcoes.map((s) => {
                const l = ix.livres(s);
                const nao = s.status === "cancelada";
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={s.id === saidaId}
                    disabled={Boolean(trava) && s.id !== saidaId}
                    className={`saida ${s.id === saidaId ? "ativa" : ""} ${nao ? "nao" : ""}`}
                    onClick={() => setSaidaId(s.id)}
                  >
                    <small>{s.data === hoje ? "hoje" : semana(s.data)}</small>
                    <b>{diaMes(s.data)}</b>
                    <span>{s.hora}</span>
                    <em>{nao ? "não sai" : l === 0 ? "lotado" : nVagas(l)}</em>
                  </button>
                );
              })}
            </div>
          ) : (
            <Vazio titulo="Sem datas abertas" texto="Novas saídas aparecem aqui assim que o parceiro publica." />
          )}

          {saida ? (
            <>
              <div className="vagas-caixa" id="vagas">
                <Vagas key={`${p.id}-${saida.vagas}`} tipo={p.dependeDoMar ? "barco" : "terra"} total={saida.vagas} vendidas={vendidas} outras={presas} minhas={parada ? 0 : Math.min(pedido, livres + (trava?.pessoas ?? 0))} seguradas={Boolean(trava)} parado={parada} />
                <ul className="legenda">
                  <li className="l-livre">Livre</li>
                  <li className="l-vendida">Vendida</li>
                  <li className="l-outra">Em pagamento</li>
                  <li className="l-minha">Sua</li>
                </ul>
              </div>

              {parada ? (
                <div className="nota-parada">
                  <Selo tom="erro">Esta saída não vai acontecer</Selo>
                  <p>{maiuscula(MOTIVO[saida.motivo ?? "mar"].aviso)}. Escolha outra data acima.</p>
                </div>
              ) : trava ? (
                <div className="travada" id="travada">
                  <div className="travada-linha">
                    <LockKeyhole size={20} aria-hidden="true" />
                    <span>
                      <b>{nVagas(trava.pessoas)} {trava.pessoas === 1 ? "guardada" : "guardadas"} para você</b>
                      <small>Se o tempo acabar, voltam sozinhas para a agenda</small>
                    </span>
                    <output className="cronometro">{relogio(Math.min(DEZ_MINUTOS, trava.ate - agora))}</output>
                  </div>
                  <button type="button" className="btn principal grande" onClick={() => rota.push(`/reservar/${trava.id}`)}>
                    Pagar {reais(p.preco * trava.pessoas)}
                  </button>
                  <button
                    type="button"
                    className="btn fantasma"
                    onClick={() => soltaVaga(trava.id)}
                  >
                    Soltar as vagas
                  </button>
                </div>
              ) : (
                <div className="pedido" id="pedido">
                  <div className="pedido-linha">
                    <span>Pessoas</span>
                    <Contador valor={gente} max={Math.max(1, Math.min(10, p.vagas))} aoMudar={setGente} rotulo="Número de pessoas" />
                    <b>{reais(p.preco * gente)}</b>
                  </div>
                  <Botao className="principal grande" aoFazer={guarda} disabled={gente > livres}>
                    {livres === 0 ? "Saída lotada" : gente > livres ? (livres === 1 ? "Só resta 1 vaga" : `Só restam ${livres} vagas`) : `Guardar ${nVagas(gente)}`}
                  </Botao>
                  <p className="miudo">{maiuscula(rotuloDia(saida.data, hoje))}, {saida.hora}. Ficam guardadas por dez minutos, só para você pagar com calma.</p>
                </div>
              )}
            </>
          ) : null}
        </section>
      </div>
    </main>
  );
}
