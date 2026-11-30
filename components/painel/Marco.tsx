"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Anchor, ArrowUpRight, Compass, HandCoins, LifeBuoy, Menu, RotateCcw, Sailboat, TicketCheck, X } from "lucide-react";
import { Foto, Skel } from "@/components/ui";
import { useCais } from "@/lib/loja";

const LINKS = [
  { href: "/painel", nome: "Dia do passeio", i: Sailboat },
  { href: "/painel/reservas", nome: "Reservas", i: TicketCheck },
  { href: "/painel/passeios", nome: "Passeios", i: Compass },
  { href: "/painel/repasses", nome: "Repasses", i: HandCoins },
  { href: "/painel/ultima-vaga", nome: "Teste da última vaga", i: LifeBuoy },
];

export default function Marco({ children }: { children: React.ReactNode }) {
  const caminho = usePathname();
  const { estado, reinicia, avisa } = useCais();
  const [aberto, setAberto] = useState(false);
  useEffect(() => setAberto(false), [caminho]);
  const atual = LINKS.find((l) => l.href === caminho);
  const esperando = estado ? estado.reservas.filter((r) => r.estado === "escolher").length : 0;
  return (
    <div className="app">
      <aside className={`sidebar ${aberto ? "open" : ""}`}>
        <Link href="/" className="marca clara">
          <span className="marca-sinal">
            <Anchor size={19} strokeWidth={2.4} aria-hidden="true" />
          </span>
          Cais Aberto
        </Link>
        <nav aria-label="Painel">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`lado-link ${caminho === l.href ? "ativo" : ""}`} aria-current={caminho === l.href ? "page" : undefined}>
              <l.i size={19} aria-hidden="true" />
              {l.nome}
              {l.href === "/painel/reservas" && esperando ? <span className="conta-aviso">{esperando}</span> : null}
            </Link>
          ))}
        </nav>
        <div className="lado-fim">
          <Link href="/" className="lado-link">
            <ArrowUpRight size={18} aria-hidden="true" /> Ver o site
          </Link>
          <button
            type="button"
            className="lado-link"
            onClick={() => {
              reinicia();
              avisa("Os dados voltaram ao início", "info");
            }}
          >
            <RotateCcw size={18} aria-hidden="true" /> Voltar ao início
          </button>
        </div>
      </aside>
      <div className={`scrim ${aberto ? "show" : ""}`} onClick={() => setAberto(false)} />
      <div className="main">
        <div className="topbar">
          <button type="button" className="btn-icone so-celular" aria-label={aberto ? "Fechar menu" : "Abrir menu"} onClick={() => setAberto(!aberto)}>
            {aberto ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1>{atual?.nome ?? "Painel"}</h1>
          <span className="quem">
            <span>
              <b>Marina Salles</b>
              <small>Operação</small>
            </span>
            <Foto k="rosto9" w={88} h={88} className="retrato mini" alt="Retrato de Marina Salles" />
          </span>
        </div>
        <main className="conteudo">
          {estado ? (
            children
          ) : (
            <div className="esqueleto">
              <div className="kpis">
                {Array.from({ length: 4 }, (_, i) => (
                  <Skel key={i} h={96} r={18} />
                ))}
              </div>
              <Skel h={300} r={20} />
              <Skel h={240} r={20} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
