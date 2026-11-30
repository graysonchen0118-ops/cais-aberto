"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BellRing, CalendarClock, CalendarSync, HandCoins, LockKeyhole, Search, Ship, Sun, Waves } from "lucide-react";
import { Cais } from "@/components/three";
import { Contador, Foto, Inclina, Revela, Selo } from "@/components/ui";
import CartaoPasseio, { CartaoEspera } from "./CartaoPasseio";
import { useParalaxe } from "@/components/useParalaxe";
import { useCais } from "@/lib/loja";
import { indice } from "@/lib/consulta";
import { CATEGORIA, CATEGORIAS } from "@/lib/nomes";
import type { ChaveFoto } from "@/lib/fotos";
import type { Categoria } from "@/lib/tipos";
import { PARCEIROS } from "@/lib/mock/parceiros";
import { diaLocal, maiuscula, rotuloDia, somaDias } from "@/lib/util";

const FOTO_CATEGORIA: Record<Categoria, ChaveFoto> = { mar: "lancha1", cachoeira: "cachoeira3", trilha: "trilha1", cultura: "centro5", sabores: "culinaria1" };

const PERGUNTAS = [
  { p: "E se o passeio não sair?", r: "Você recebe um aviso e escolhe em Minhas viagens: remarcar para outra data com vaga, sem pagar de novo, ou pedir o valor de volta pelo mesmo meio de pagamento." },
  { p: "Por quanto tempo minha vaga fica guardada?", r: "Por dez minutos, a partir do momento em que você toca em Guardar vagas. Se o pagamento não for feito, elas voltam sozinhas para a agenda." },
  { p: "Quando o parceiro recebe?", r: "Só depois que o passeio acontece. Até lá, o valor fica retido, e é isso que permite devolver tudo quando a saída é cancelada." },
  { p: "Preciso imprimir alguma coisa?", r: "Não. Basta mostrar o código da reserva no ponto de encontro." },
];

export default function Inicio() {
  useParalaxe();
  const rota = useRouter();
  const { estado } = useCais();
  const [bravo, setBravo] = useState(false);
  const [escolha, setEscolha] = useState<"remarcar" | "reembolso" | null>(null);
  const [tipo, setTipo] = useState("");
  const [dia, setDia] = useState("");
  const [gente, setGente] = useState(2);

  const agora = estado ? Date.now() : 0;
  const hoje = estado ? diaLocal(agora) : "";
  const destaques = useMemo(() => {
    if (!estado) return [];
    const ix = indice(estado, Date.now());
    const ordem = ["escuna", "jipe", "centro", "trilha", "cozinha", "caiaque"];
    return ordem
      .map((id) => estado.passeios.find((p) => p.id === id && p.ativo))
      .flatMap((p) => {
        if (!p) return [];
        const s = ix.proximas(p)[0];
        return [{ p, s, livres: s ? ix.livres(s) : 0 }];
      });
  }, [estado]);

  const mudaMar = (v: boolean) => {
    setBravo(v);
    setEscolha(null);
  };
  const busca = () => {
    const q = new URLSearchParams();
    if (tipo) q.set("tipo", tipo);
    if (dia) q.set("dia", dia);
    if (gente > 1) q.set("pessoas", String(gente));
    rota.push(`/passeios?${q}`);
  };

  return (
    <main>
      <section className={`capa ${bravo ? "bravo" : ""}`}>
        <div className="capa-ceu" aria-hidden="true" />
        <Cais mar={bravo ? 1 : 0.06} rumo={bravo ? "fica" : "sai"} />
        <div className="faixa capa-grade">
          <div className="capa-texto">
            <p className="sobre">Passeios em Paraty</p>
            <h1>Reserve o passeio. Se o dia mudar, você escolhe.</h1>
            <p className="capa-sub">Barco, cachoeira, trilha e boa mesa, com vagas reais e quem conhece o caminho. Se a saída não acontecer, remarque ou receba de volta, sem precisar discutir no cais.</p>
            <div className="mar-troca" role="radiogroup" aria-label="Como está o mar">
              <button type="button" role="radio" aria-checked={!bravo} className={!bravo ? "ativo" : ""} onClick={() => mudaMar(false)}>
                <Sun size={17} aria-hidden="true" /> Mar calmo
              </button>
              <button type="button" role="radio" aria-checked={bravo} className={bravo ? "ativo" : ""} onClick={() => mudaMar(true)}>
                <Waves size={17} aria-hidden="true" /> Mar agitado
              </button>
            </div>
          </div>

          <div className="aviso-celular" aria-live="polite">
            <div className="aviso-topo">
              <span>
                <Ship size={16} aria-hidden="true" /> Escuna pelas ilhas da baía
              </span>
              <small>Sábado, 09:00 · 2 pessoas</small>
            </div>
            {!bravo ? (
              <div className="aviso-corpo" key="calmo">
                <Selo tom="ok">Saída confirmada</Selo>
                <p>O mar está calmo e a escuna já vai sair. Seu lugar está garantido.</p>
              </div>
            ) : escolha === null ? (
              <div className="aviso-corpo" key="bravo">
                <Selo tom="alerta">A escuna não sai hoje</Selo>
                <p>O mar está agitado, e não dá para navegar com segurança. O que você prefere?</p>
                <div className="aviso-botoes">
                  <button type="button" className="btn principal pequeno" onClick={() => setEscolha("remarcar")}>
                    Remarcar
                  </button>
                  <button type="button" className="btn contorno pequeno" onClick={() => setEscolha("reembolso")}>
                    Receber de volta
                  </button>
                </div>
              </div>
            ) : (
              <div className="aviso-corpo" key={escolha}>
                <Selo tom="ok">{escolha === "remarcar" ? "Remarcado para domingo, 09:00" : "R$ 180 a caminho do seu Pix"}</Selo>
                <p>{escolha === "remarcar" ? "Suas duas vagas foram para domingo, sem novo pagamento." : "Como o parceiro ainda não tinha recebido, o valor volta inteiro."}</p>
              </div>
            )}
          </div>
        </div>

        <div className="faixa">
          <form
            className="busca"
            onSubmit={(ev) => {
              ev.preventDefault();
              busca();
            }}
          >
            <label>
              <span>O que fazer</span>
              <select value={tipo} onChange={(ev) => setTipo(ev.target.value)}>
                <option value="">Todos os passeios</option>
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORIA[c]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Quando</span>
              <select value={dia} onChange={(ev) => setDia(ev.target.value)}>
                <option value="">Qualquer dia</option>
                {hoje
                  ? Array.from({ length: 14 }, (_, i) => somaDias(hoje, i)).map((d) => (
                      <option key={d} value={d}>
                        {maiuscula(rotuloDia(d, hoje))}
                      </option>
                    ))
                  : null}
              </select>
            </label>
            <div className="busca-gente">
              <span>Pessoas</span>
              <Contador valor={gente} max={10} aoMudar={setGente} rotulo="Número de pessoas" />
            </div>
            <button type="submit" className="btn principal grande">
              <Search size={18} aria-hidden="true" /> Buscar
            </button>
          </form>
        </div>
      </section>

      <section className="secao">
        <div className="faixa">
          <Revela className="titulo-linha">
            <div>
              <h2>Próximas saídas</h2>
              <p>As vagas mudam assim que alguém reserva.</p>
            </div>
            <Link href="/passeios" className="link-seta">
              Ver todos os passeios <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </Revela>
          <div className="grade-cartoes tres">
            {estado
              ? destaques.map(({ p, s, livres }, i) => (
                  <Revela key={p.id} atraso={(i % 3) * 70}>
                    <CartaoPasseio p={p} proxima={s} livres={livres} hoje={hoje} />
                  </Revela>
                ))
              : Array.from({ length: 6 }, (_, i) => <CartaoEspera key={i} />)}
          </div>
        </div>
      </section>

      <section className="secao tipos">
        <div className="faixa">
          <Revela>
            <h2>Que dia você quer ter?</h2>
          </Revela>
          <div className="tipos-grade">
            {CATEGORIAS.map((c, i) => (
              <Link key={c} href={`/passeios?tipo=${c}`} className={`tipo tipo-${i}`}>
                <span className="tipo-foto" data-vel={i % 2 ? "-0.04" : "0.04"}>
                  <Foto k={FOTO_CATEGORIA[c]} w={700} h={860} />
                </span>
                <span className="tipo-nome">
                  {CATEGORIA[c]} <ArrowRight size={18} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="secao muda" id="quando-muda">
        <div className="muda-fundo" data-vel="0.1" aria-hidden="true">
          <Foto k="bravo1" w={1600} h={1000} alt="" />
        </div>
        <div className="faixa muda-conteudo">
          <Revela className="muda-texto">
            <p className="sobre clara">Quando o dia muda</p>
            <h2>O passeio pode parar. Você não fica sem resposta.</h2>
            <p>Às vezes o mar fica agitado, a ponte da trilha é fechada ou o grupo não se forma. O caminho é sempre o mesmo, e cada pessoa sabe o que acontece com o dinheiro.</p>
          </Revela>
          <ol className="passos">
            {[
              { i: BellRing, t: "O aviso chega ao celular", x: "A equipe informa o motivo, e todas as reservas da saída recebem o aviso ao mesmo tempo." },
              { i: CalendarSync, t: "Você escolhe", x: "Remarque para uma data que tenha vaga ou receba o valor de volta." },
              { i: LockKeyhole, t: "O dinheiro espera", x: "O parceiro só recebe quando o passeio acontece. Por isso, dá para devolver o valor inteiro." },
            ].map((x, i) => (
              <li key={x.t} data-vel={["-0.03", "-0.06", "-0.09"][i]}>
                <Revela atraso={i * 110}>
                  <Inclina className="passo" max={7}>
                    <x.i size={24} aria-hidden="true" />
                    <b>{x.t}</b>
                    <p>{x.x}</p>
                  </Inclina>
                </Revela>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="secao">
        <div className="faixa">
          <Revela>
            <h2>Quem leva você</h2>
            <p className="secao-sub">Pessoas daqui, que também sabem quando é melhor não sair.</p>
          </Revela>
          <div className="pessoas-grade">
            {PARCEIROS.slice(0, 6).map((x, i) => (
              <Revela key={x.id} atraso={(i % 3) * 70}>
                <Inclina className="pessoa" max={4}>
                  <Foto k={x.foto} w={176} h={176} className="retrato" alt={`Retrato de ${x.pessoa}`} />
                  <div>
                    <b>{x.pessoa}</b>
                    <small>{x.papel}</small>
                    <p>{x.frase}</p>
                  </div>
                </Inclina>
              </Revela>
            ))}
          </div>
        </div>
      </section>

      <section className="secao perguntas" id="perguntas">
        <div className="faixa perguntas-grade">
          <Revela>
            <h2>Antes de reservar</h2>
            <div className="perguntas-sinais">
              <span>
                <CalendarClock size={20} aria-hidden="true" /> Vaga guardada por 10 minutos
              </span>
              <span>
                <HandCoins size={20} aria-hidden="true" /> Parceiro recebe só depois do passeio
              </span>
            </div>
          </Revela>
          <div>
            {PERGUNTAS.map((q) => (
              <details key={q.p} className="pergunta">
                <summary>{q.p}</summary>
                <p>{q.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
