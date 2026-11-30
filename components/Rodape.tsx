"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Anchor } from "lucide-react";
import { CATEGORIA, CATEGORIAS } from "@/lib/nomes";

export default function Rodape() {
  const caminho = usePathname();
  if (caminho.startsWith("/painel")) return null;
  return (
    <footer className="rodape">
      <div className="faixa rodape-grade">
        <div>
          <span className="marca clara">
            <span className="marca-sinal">
              <Anchor size={19} strokeWidth={2.4} aria-hidden="true" />
            </span>
            Cais Aberto
          </span>
          <p>Passeios com quem vive em Paraty. Se o dia mudar, a escolha é sua.</p>
        </div>
        <div>
          <b>Passeios</b>
          {CATEGORIAS.map((c) => (
            <Link key={c} href={`/passeios?tipo=${c}`}>
              {CATEGORIA[c]}
            </Link>
          ))}
        </div>
        <div>
          <b>Sua viagem</b>
          <Link href="/minhas-viagens">Minhas viagens</Link>
          <Link href="/#quando-muda">Remarcação e reembolso</Link>
          <Link href="/#perguntas">Perguntas frequentes</Link>
        </div>
      </div>
      <div className="faixa rodape-fim">© 2026 Cais Aberto</div>
    </footer>
  );
}
