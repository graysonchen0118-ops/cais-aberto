"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { IconeTom, Janela, Paginas, Selo, Vazio } from "@/components/ui";
import { useCais } from "@/lib/loja";
import { ESTADO, ESTADOS, FORMA, MOTIVO } from "@/lib/nomes";
import type { EstadoReserva } from "@/lib/tipos";
import { diaLocal, maiuscula, momento, normaliza, pessoas, quando, reais, rotuloDia } from "@/lib/util";

const POR_PAGINA = 12;
type Ordem = "saida" | "recente" | "valor";

export default function Reservas() {
  const { estado } = useCais();
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState<EstadoReserva | "">("");
  const [ordem, setOrdem] = useState<Ordem>("recente");
  const [pagina, setPagina] = useState(1);
  const [aberta, setAberta] = useState<string | null>(null);
  useEffect(() => setPagina(1), [texto, filtro, ordem]);

  const { linhas, contagem } = useMemo(() => {
    if (!estado) return { linhas: [], contagem: {} as Record<EstadoReserva, number> };
    const saidas = new Map(estado.saidas.map((s) => [s.id, s]));
    const passeios = new Map(estado.passeios.map((p) => [p.id, p]));
    const contagem = Object.fromEntries(ESTADOS.map((e) => [e, 0])) as Record<EstadoReserva, number>;
    estado.reservas.forEach((r) => contagem[r.estado]++);
    const q = normaliza(texto.trim());
    const linhas = estado.reservas
      .flatMap((r) => {
        const s = saidas.get(r.saidaId);
        const p = passeios.get(r.passeioId);
        return s && p && (!filtro || r.estado === filtro) && (!q || normaliza(`${r.codigo} ${r.nome} ${p.nome}`).includes(q)) ? [{ r, s, p }] : [];
      })
      .sort((a, b) => (ordem === "valor" ? b.r.total - a.r.total : ordem === "saida" ? momento(a.s) - momento(b.s) : b.r.historico[b.r.historico.length - 1].quando - a.r.historico[a.r.historico.length - 1].quando));
    return { linhas, contagem };
  }, [estado, texto, filtro, ordem]);

  if (!estado) return null;
  const hoje = diaLocal(Date.now());
  const total = Math.ceil(linhas.length / POR_PAGINA);
  const vista = linhas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const x = aberta ? linhas.find((l) => l.r.codigo === aberta) : null;

  return (
    <div className="bloco lista-painel">
      <div className="lista-ferramentas">
        <label className="busca-texto">
          <Search size={17} aria-hidden="true" />
          <input value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder="Nome, código ou passeio" aria-label="Buscar reserva" />
        </label>
        <select value={ordem} onChange={(ev) => setOrdem(ev.target.value as Ordem)} aria-label="Ordenar">
          <option value="recente">Última mudança</option>
          <option value="saida">Data da saída</option>
          <option value="valor">Maior valor</option>
        </select>
      </div>
      <div className="fichas">
        <button type="button" className={`ficha ${filtro === "" ? "ativa" : ""}`} aria-pressed={filtro === ""} onClick={() => setFiltro("")}>
          Todas <small>{estado.reservas.length}</small>
        </button>
        {ESTADOS.map((e) => (
          <button key={e} type="button" className={`ficha ${filtro === e ? "ativa" : ""}`} aria-pressed={filtro === e} onClick={() => setFiltro(e)}>
            {ESTADO[e].nome} <small>{contagem[e]}</small>
          </button>
        ))}
      </div>
      {vista.length ? (
        <div className="tabela-caixa">
          <table className="tabela">
            <thead>
              <tr>
                <th>Reserva</th>
                <th>Passeio</th>
                <th>Saída</th>
                <th className="num">Valor</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {vista.map(({ r, s, p }) => (
                <tr key={r.codigo}>
                  <td data-t="Reserva">
                    <button type="button" className="link-linha" onClick={() => setAberta(r.codigo)}>
                      {r.nome}
                    </button>
                    <small>
                      {r.codigo} · {pessoas(r.pessoas)}
                    </small>
                  </td>
                  <td data-t="Passeio">{p.nome}</td>
                  <td data-t="Saída">
                    {maiuscula(rotuloDia(s.data, hoje))}
                    <small>{s.hora}</small>
                  </td>
                  <td data-t="Valor" className="num">
                    {reais(r.total)}
                    <small>{FORMA[r.forma]}</small>
                  </td>
                  <td data-t="Estado">
                    <Selo tom={ESTADO[r.estado].tom}>{ESTADO[r.estado].nome}</Selo>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Vazio titulo="Nenhuma reserva encontrada" texto="Tente outro nome, código ou estado." />
      )}
      <Paginas pagina={pagina} total={total} aoIr={setPagina} />

      <Janela aberta={Boolean(x)} titulo={x ? `Reserva ${x.r.codigo}` : ""} aoFechar={() => setAberta(null)} largura={460} lateral>
        {x ? (
          <div className="ficha-reserva">
            <Selo tom={ESTADO[x.r.estado].tom}>{ESTADO[x.r.estado].nome}</Selo>
            <h2>{x.r.nome}</h2>
            <p>
              {x.r.celular}
              <br />
              {x.r.email}
            </p>
            <dl>
              <div>
                <dt>Passeio</dt>
                <dd>{x.p.nome}</dd>
              </div>
              <div>
                <dt>Saída</dt>
                <dd>
                  {maiuscula(rotuloDia(x.s.data, hoje))}, {x.s.hora}
                </dd>
              </div>
              <div>
                <dt>Grupo</dt>
                <dd>{pessoas(x.r.pessoas)}</dd>
              </div>
              <div>
                <dt>Valor</dt>
                <dd>
                  {reais(x.r.total)} no {FORMA[x.r.forma]}
                </dd>
              </div>
              {x.r.motivo ? (
                <div>
                  <dt>Motivo</dt>
                  <dd>{MOTIVO[x.r.motivo].curto}</dd>
                </div>
              ) : null}
            </dl>
            <h3>Histórico</h3>
            <ol className="historico">
              {x.r.historico.map((h, i) => (
                <li key={i} className={`h-${h.tom}`}>
                  <IconeTom tom={h.tom} size={16} />
                  <span>
                    {h.texto}
                    <small>{quando(h.quando)}</small>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </Janela>
    </div>
  );
}
