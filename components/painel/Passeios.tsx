"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Botao, Campo, Foto, Janela, Selo, Vazio } from "@/components/ui";
import { useCais, type DadosPasseio } from "@/lib/loja";
import { indice } from "@/lib/consulta";
import { CATEGORIA, CATEGORIAS } from "@/lib/nomes";
import { PARCEIROS } from "@/lib/mock/parceiros";
import type { Categoria, Passeio } from "@/lib/tipos";
import { diaLocal, duracao, maiuscula, normaliza, reais, rotuloDia } from "@/lib/util";

type Erros = Partial<Record<"nome" | "resumo" | "preco" | "vagas" | "minimo" | "duracao" | "encontro" | "hora", string>>;

const VAZIO: DadosPasseio = { nome: "", resumo: "", categoria: "mar", parceiroId: "p1", preco: 100, duracao: 3, vagas: 12, minimo: 4, encontro: "", dependeDoMar: true, hora: "09:00" };

export default function Passeios() {
  const { estado, salvaPasseio, alternaPasseio, excluiPasseio, avisa } = useCais();
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<Categoria | "">("");
  const [editando, setEditando] = useState<{ id?: string; d: DadosPasseio } | null>(null);
  const [excluindo, setExcluindo] = useState<Passeio | null>(null);
  const [erros, setErros] = useState<Erros>({});

  const ix = useMemo(() => (estado ? indice(estado, Date.now()) : null), [estado]);
  if (!estado || !ix) return null;
  const hoje = diaLocal(Date.now());
  const q = normaliza(texto.trim());
  const lista = estado.passeios.filter((p) => (!tipo || p.categoria === tipo) && (!q || normaliza(p.nome).includes(q)));

  const abre = (p?: Passeio) => {
    setErros({});
    setEditando(p ? { id: p.id, d: { nome: p.nome, resumo: p.resumo, categoria: p.categoria, parceiroId: p.parceiroId, preco: p.preco, duracao: p.duracao, vagas: p.vagas, minimo: p.minimo, encontro: p.encontro, dependeDoMar: p.dependeDoMar, hora: p.horarios[0] } } : { d: VAZIO });
  };
  const poe = <K extends keyof DadosPasseio>(k: K, v: DadosPasseio[K]) => setEditando((e) => (e ? { ...e, d: { ...e.d, [k]: v } } : e));

  const salva = async () => {
    if (!editando) return;
    const { d, id } = editando;
    const e: Erros = {};
    if (d.nome.trim().length < 4) e.nome = "Dê um nome ao passeio.";
    if (d.resumo.trim().length < 10) e.resumo = "Escreva uma frase curta sobre o passeio.";
    if (!(d.preco >= 10)) e.preco = "O preço mínimo é R$ 10.";
    if (!(d.duracao > 0)) e.duracao = "Informe a duração.";
    if (!(d.vagas >= 1 && d.vagas <= 60)) e.vagas = "Use de 1 a 60 vagas.";
    if (!(d.minimo >= 1) || d.minimo > d.vagas) e.minimo = "O mínimo não pode passar das vagas.";
    if (d.encontro.trim().length < 4) e.encontro = "Informe o ponto de encontro.";
    if (!id && !/^\d{2}:\d{2}$/.test(d.hora)) e.hora = "Informe o horário.";
    setErros(e);
    if (Object.keys(e).length) return;
    const p = await salvaPasseio({ ...d, nome: d.nome.trim(), resumo: d.resumo.trim(), encontro: d.encontro.trim() }, id);
    setEditando(null);
    avisa(id ? `${p.nome} atualizado` : `${p.nome} publicado no site`);
  };

  return (
    <div className="bloco lista-painel">
      <div className="lista-ferramentas">
        <label className="busca-texto">
          <Search size={17} aria-hidden="true" />
          <input value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder="Buscar passeio" aria-label="Buscar passeio" />
        </label>
        <select value={tipo} onChange={(ev) => setTipo(ev.target.value as Categoria | "")} aria-label="Tipo">
          <option value="">Todos os tipos</option>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {CATEGORIA[c]}
            </option>
          ))}
        </select>
        <button type="button" id="novo-passeio" className="btn principal" onClick={() => abre()}>
          <Plus size={18} aria-hidden="true" /> Novo passeio
        </button>
      </div>

      {lista.length ? (
        <div className="grade-passeios">
          {lista.map((p) => {
            const s = ix.proximas(p)[0];
            return (
              <article key={p.id} className={`passeio-painel ${p.ativo ? "" : "pausado"}`}>
                <Foto k={p.fotos[0]} w={280} h={220} />
                <div className="passeio-painel-corpo">
                  <div className="passeio-painel-topo">
                    <b>{p.nome}</b>
                    <Selo tom={p.ativo ? "ok" : "neutro"} icone={false}>
                      {p.ativo ? "Publicado" : "Pausado"}
                    </Selo>
                  </div>
                  <small>
                    {reais(p.preco)} · {duracao(p.duracao)} · {p.minimo} a {p.vagas} pessoas
                  </small>
                  <small>{s ? `Próxima: ${maiuscula(rotuloDia(s.data, hoje))}, ${s.hora}` : "Sem próxima saída"}</small>
                  <div className="passeio-painel-acoes">
                    <button type="button" className="btn fantasma pequeno" onClick={() => abre(p)}>
                      <Pencil size={15} aria-hidden="true" /> Editar
                    </button>
                    <Botao
                      className="fantasma pequeno"
                      aoFazer={async () => {
                        await alternaPasseio(p.id);
                        avisa(p.ativo ? `${p.nome} pausado` : `${p.nome} publicado`, "info");
                      }}
                    >
                      {p.ativo ? "Pausar" : "Publicar"}
                    </Botao>
                    <button type="button" className="btn-icone" aria-label={`Excluir ${p.nome}`} onClick={() => setExcluindo(p)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <Vazio titulo="Nenhum passeio encontrado" texto="Mude a busca ou o tipo." />
      )}

      <Janela aberta={Boolean(editando)} titulo={editando?.id ? "Editar passeio" : "Novo passeio"} aoFechar={() => setEditando(null)} largura={640}>
        {editando ? (
          <div className="form-passeio">
            <Campo rotulo="Nome" erro={erros.nome}>
              {(id, d) => <input id={id} aria-describedby={d} value={editando.d.nome} onChange={(ev) => poe("nome", ev.target.value)} />}
            </Campo>
            <Campo rotulo="Frase curta" erro={erros.resumo}>
              {(id, d) => <input id={id} aria-describedby={d} value={editando.d.resumo} onChange={(ev) => poe("resumo", ev.target.value)} />}
            </Campo>
            <div className="campos-dois">
              <Campo rotulo="Tipo">
                {(id) => (
                  <select
                    id={id}
                    value={editando.d.categoria}
                    onChange={(ev) => {
                      poe("categoria", ev.target.value as Categoria);
                      poe("dependeDoMar", ev.target.value === "mar");
                    }}
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c} value={c}>
                        {CATEGORIA[c]}
                      </option>
                    ))}
                  </select>
                )}
              </Campo>
              <Campo rotulo="Parceiro">
                {(id) => (
                  <select id={id} value={editando.d.parceiroId} onChange={(ev) => poe("parceiroId", ev.target.value)}>
                    {PARCEIROS.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.nome}
                      </option>
                    ))}
                  </select>
                )}
              </Campo>
              <Campo rotulo="Preço por pessoa (R$)" erro={erros.preco}>
                {(id, d) => <input id={id} type="number" min={10} aria-describedby={d} value={editando.d.preco || ""} onChange={(ev) => poe("preco", Number(ev.target.value))} />}
              </Campo>
              <Campo rotulo="Duração (horas)" erro={erros.duracao}>
                {(id, d) => <input id={id} type="number" min={0.5} step={0.5} aria-describedby={d} value={editando.d.duracao || ""} onChange={(ev) => poe("duracao", Number(ev.target.value))} />}
              </Campo>
              <Campo rotulo="Vagas" erro={erros.vagas}>
                {(id, d) => <input id={id} type="number" min={1} max={60} aria-describedby={d} value={editando.d.vagas || ""} onChange={(ev) => poe("vagas", Number(ev.target.value))} />}
              </Campo>
              <Campo rotulo="Grupo mínimo" erro={erros.minimo}>
                {(id, d) => <input id={id} type="number" min={1} aria-describedby={d} value={editando.d.minimo || ""} onChange={(ev) => poe("minimo", Number(ev.target.value))} />}
              </Campo>
              <Campo rotulo="Ponto de encontro" erro={erros.encontro}>
                {(id, d) => <input id={id} aria-describedby={d} value={editando.d.encontro} onChange={(ev) => poe("encontro", ev.target.value)} />}
              </Campo>
              {!editando.id ? (
                <Campo rotulo="Horário diário" erro={erros.hora}>
                  {(id, d) => <input id={id} type="time" aria-describedby={d} value={editando.d.hora} onChange={(ev) => poe("hora", ev.target.value)} />}
                </Campo>
              ) : null}
            </div>
            <label className="marcar">
              <input type="checkbox" checked={editando.d.dependeDoMar} onChange={(ev) => poe("dependeDoMar", ev.target.checked)} />
              Depende do mar
            </label>
            <Botao className="principal grande" aoFazer={salva}>
              {editando.id ? "Salvar mudanças" : "Publicar passeio"}
            </Botao>
          </div>
        ) : null}
      </Janela>

      <Janela aberta={Boolean(excluindo)} titulo="Excluir passeio" aoFechar={() => setExcluindo(null)} largura={460}>
        <p className="janela-sub">{excluindo?.nome} só pode ser excluído se não houver reserva em aberto.</p>
        <div className="decisao-botoes">
          <Botao
            className="perigo"
            aoFazer={async () => {
              if (!excluindo) return;
              const deu = await excluiPasseio(excluindo.id);
              avisa(deu ? "Passeio retirado do site" : "Há reservas em aberto. Pause as vendas e resolva essas reservas antes.", deu ? "ok" : "alerta");
              setExcluindo(null);
            }}
          >
            Excluir
          </Botao>
          <button type="button" className="btn fantasma" onClick={() => setExcluindo(null)}>
            Voltar
          </button>
        </div>
      </Janela>
    </div>
  );
}
