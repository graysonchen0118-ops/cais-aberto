"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Anchor, Menu, X } from "lucide-react";
import { useCais } from "@/lib/loja";

const LINKS = [
  { href: "/passeios", nome: "Passeios" },
  { href: "/#quando-muda", nome: "Se o dia mudar" },
  { href: "/minhas-viagens", nome: "Minhas viagens" },
];

export default function Cabecalho() {
  const caminho = usePathname();
  const { estado } = useCais();
  const [aberto, setAberto] = useState(false);
  useEffect(() => setAberto(false), [caminho]);
  if (caminho.startsWith("/painel")) return null;
  const pendentes = estado ? estado.reservas.filter((r) => estado.minhas.includes(r.codigo) && r.estado === "escolher").length : 0;
  return (
    <header className="cabecalho">
      <div className="faixa cab-linha">
        <Link href="/" className="marca">
          <span className="marca-sinal">
            <Anchor size={19} strokeWidth={2.4} aria-hidden="true" />
          </span>
          Cais Aberto
        </Link>
        <nav className={`cab-nav ${aberto ? "aberta" : ""}`} aria-label="Principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`cab-link ${caminho === l.href || (l.href === "/passeios" && caminho.startsWith("/passeios")) ? "ativo" : ""}`} onClick={() => setAberto(false)}>
              {l.nome}
              {l.href === "/minhas-viagens" && pendentes ? <span className="conta-aviso">{pendentes}</span> : null}
            </Link>
          ))}
          <Link href="/painel" className="btn contorno pequeno">
            Painel da equipe
          </Link>
        </nav>
        <button type="button" className="btn-icone so-celular" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
          {aberto ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
