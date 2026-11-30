"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import CartaoPasseio, { CartaoEspera } from "./CartaoPasseio";
import { Contador, Paginas, Vazio } from "@/components/ui";
import { useCais } from "@/lib/loja";
import { indice } from "@/lib/consulta";
import { CATEGORIA, CATEGORIAS } from "@/lib/nomes";
import type { Categoria } from "@/lib/tipos";
import { diaLocal, diaMes, momento, normaliza, reais, semana, somaDias } from "@/lib/util";

const POR_PAGINA = 9;
type Ordem = "proxima" | "menor" | "maior" | "curta";

export default function Catalogo() {
  const params = useSearchParams();
  const { estado } = useCais();
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<Categoria | "">("");
  const [dia, setDia] = useState("");
  const [gente, setGente] = useState(1);
  const [teto, setTeto] = useState(350);
  const [semMar, setSemMar] = useState(false);
  const [ordem, setOrdem] = useState<Ordem>("proxima");
  const [pagina, setPagina] = useState(1);
  const [filtros, setFiltros] = useState(false);

  useEffect(() => {
    const t = params.get("tipo") as Categoria | null;
    setTipo(t && CATEGORIAS.includes(t) ? t : "");
    const d = params.get("dia") ?? "";
    setDia(/^\d{4}-\d{2}-\d{2}$/.test(d) ? d : "");
    setGente(Math.min(10, Math.max(1, Number(params.get("pessoas")) || 1)));
  }, [params]);
  useEffect(() => setPagina(1), [texto, tipo, dia, gente, teto, semMar, ordem]);

  const hoje = estado ? diaLocal(Date.now()) : "";
  const lista = useMemo(() => {
    if (!estado) return [];
    const ix = indice(estado, Date.now());
    const q = normaliza(texto.trim());
    const r = estado.passeios
      .filter((p) => p.ativo && (!tipo || p.categoria === tipo) && p.preco <= teto && (!semMar || !p.dependeDoMar) && (!q || normaliza(`${p.nome} ${p.resumo} ${CATEGORIA[p.categoria]}`).includes(q)))
      .flatMap((p) => {
        const s = ix.proximas(p, gente, dia || undefined)[0];
        return s ? [{ p, s, livres: ix.livres(s) }] : [];
      });
    const por: Record<Ordem, (a: (typeof r)[0], b: (typeof r)[0]) => number> = {
      proxima: (a, b) => momento(a.s) - momento(b.s),
      menor: (a, b) => a.p.preco - b.p.preco,
      maior: (a, b) => b.p.preco - a.p.preco,
      curta: (a, b) => a.p.duracao - b.p.duracao,
    };
    return r.sort(por[ordem]);
  }, [estado, texto, tipo, dia, gente, teto, semMar, ordem]);

  const total = Math.ceil(lista.length / POR_PAGINA);
  const vista = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const limpa = () => {
    setTexto("");
    setTipo("");
    setDia("");
    setGente(1);
    setTeto(350);
    setSemMar(false);
  };

  return (
    <main className="faixa pagina">
      <div className="pagina-topo">
        <h1>Passeios</h1>
        <p>Só aparecem saídas com vaga para o seu grupo.</p>
      </div>

      <div className="dias" role="group" aria-label="Dia do passeio">
        <button type="button" className={`dia ${dia === "" ? "ativo" : ""}`} aria-pressed={dia === ""} onClick={() => setDia("")}>
          <small>Qualquer</small>
          <b>dia</b>
        </button>
        {hoje
          ? Array.from({ length: 14 }, (_, i) => somaDias(hoje, i)).map((d) => (
              <button key={d} type="button" className={`dia ${dia === d ? "ativo" : ""}`} aria-pressed={dia === d} onClick={() => setDia(d)}>
                <small>{d === hoje ? "hoje" : semana(d)}</small>
                <b>{diaMes(d)}</b>
              </button>
            ))
          : Array.from({ length: 8 }, (_, i) => <span key={i} className="skel dia" />)}
      </div>

      <div className="catalogo">
        <aside className={`filtros ${filtros ? "abertos" : ""}`} aria-label="Filtros">
          <button type="button" className="btn-icone so-celular fecha-filtros" aria-label="Fechar filtros" onClick={() => setFiltros(false)}>
            <X size={18} />
          </button>
          <label className="busca-texto">
            <Search size={17} aria-hidden="true" />
            <input value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder="Buscar passeio" aria-label="Buscar passeio" />
          </label>
          <fieldset>
            <legend>Tipo</legend>
            <div className="fichas">
              {(["", ...CATEGORIAS] as const).map((c) => (
                <button key={c || "todos"} type="button" className={`ficha ${tipo === c ? "ativa" : ""}`} aria-pressed={tipo === c} onClick={() => setTipo(c)}>
                  {c ? CATEGORIA[c] : "Todos"}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Pessoas</legend>
            <Contador valor={gente} max={10} aoMudar={setGente} rotulo="Número de pessoas" />
          </fieldset>
          <fieldset>
            <legend>
              Até <b>{reais(teto)}</b> por pessoa
            </legend>
            <input type="range" min={60} max={350} step={10} value={teto} onChange={(ev) => setTeto(Number(ev.target.value))} aria-label="Preço máximo por pessoa" />
          </fieldset>
          <label className="marcar">
            <input type="checkbox" checked={semMar} onChange={(ev) => setSemMar(ev.target.checked)} />
            Não depende do mar
          </label>
          <button type="button" className="btn fantasma" onClick={limpa}>
            Limpar filtros
          </button>
        </aside>

        <section aria-live="polite">
          <div className="lista-topo">
            <b>{estado ? `${lista.length} ${lista.length === 1 ? "passeio" : "passeios"}` : "Buscando saídas..."}</b>
            <div>
              <button type="button" className="btn contorno pequeno so-celular" onClick={() => setFiltros(true)}>
                <SlidersHorizontal size={16} aria-hidden="true" /> Filtros
              </button>
              <select value={ordem} onChange={(ev) => setOrdem(ev.target.value as Ordem)} aria-label="Ordenar">
                <option value="proxima">Sai primeiro</option>
                <option value="menor">Menor preço</option>
                <option value="maior">Maior preço</option>
                <option value="curta">Mais curto</option>
              </select>
            </div>
          </div>
          {!estado ? (
            <div className="grade-cartoes">
              {Array.from({ length: 6 }, (_, i) => (
                <CartaoEspera key={i} />
              ))}
            </div>
          ) : vista.length ? (
            <div className="grade-cartoes">
              {vista.map(({ p, s, livres }, i) => (
                <div key={p.id} className="entra" style={{ animationDelay: `${i * 35}ms` }}>
                  <CartaoPasseio p={p} proxima={s} livres={livres} hoje={hoje} dia={dia} gente={gente} />
                </div>
              ))}
            </div>
          ) : (
            <Vazio titulo="Nenhuma saída com esses filtros" texto="Tente outro dia, um grupo menor ou um preço maior.">
              <button type="button" className="btn principal" onClick={limpa}>
                Limpar filtros
              </button>
            </Vazio>
          )}
          <Paginas
            pagina={pagina}
            total={total}
            aoIr={(n) => {
              setPagina(n);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </section>
      </div>
    </main>
  );
}
