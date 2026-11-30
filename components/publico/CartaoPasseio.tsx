"use client";

import Link from "next/link";
import { Clock, Users } from "lucide-react";
import { Foto, Inclina } from "@/components/ui";
import type { Passeio, Saida } from "@/lib/tipos";
import { CATEGORIA } from "@/lib/nomes";
import { duracao, maiuscula, reais, rotuloDia, vagas } from "@/lib/util";

export default function CartaoPasseio({ p, proxima, livres, hoje, dia, gente }: { p: Passeio; proxima?: Saida; livres: number; hoje: string; dia?: string; gente?: number }) {
  const busca = new URLSearchParams();
  if (dia) busca.set("dia", dia);
  if (gente && gente > 1) busca.set("pessoas", String(gente));
  const q = busca.toString();
  return (
    <Inclina className="cartao-caixa">
      <Link href={`/passeios/${p.slug}${q ? `?${q}` : ""}`} className="cartao">
        <span className="cartao-foto">
          <Foto k={p.fotos[0]} w={640} h={460} />
          <span className="cartao-tipo">{CATEGORIA[p.categoria]}</span>
        </span>
        <span className="cartao-corpo">
          <b className="cartao-nome">{p.nome}</b>
          <span className="cartao-resumo">{p.resumo}</span>
          <span className="cartao-dados">
            <span>
              <Clock size={15} aria-hidden="true" /> {duracao(p.duracao)}
            </span>
            <span>
              <Users size={15} aria-hidden="true" /> até {p.vagas}
            </span>
          </span>
          <span className="cartao-pe">
            <span className="preco">
              <b>{reais(p.preco)}</b> por pessoa
            </span>
            {proxima ? (
              <span className={`proxima ${livres <= 4 ? "pouca" : ""}`}>
                <b>
                  {maiuscula(rotuloDia(proxima.data, hoje))}, {proxima.hora}
                </b>
                {vagas(livres)}
              </span>
            ) : (
              <span className="proxima">Sem vagas abertas</span>
            )}
          </span>
        </span>
      </Link>
    </Inclina>
  );
}

export function CartaoEspera() {
  return (
    <div className="cartao espera" aria-hidden="true">
      <span className="skel" style={{ height: 210, borderRadius: 0 }} />
      <span className="cartao-corpo">
        <span className="skel" style={{ height: 20, width: "78%" }} />
        <span className="skel" style={{ height: 14 }} />
        <span className="skel" style={{ height: 14, width: "55%" }} />
        <span className="skel" style={{ height: 34, marginTop: 14 }} />
      </span>
    </div>
  );
}
