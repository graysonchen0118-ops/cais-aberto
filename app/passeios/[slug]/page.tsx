import type { Metadata } from "next";
import { Suspense } from "react";
import Detalhe from "@/components/publico/Detalhe";
import { PASSEIOS } from "@/lib/mock/passeios";

export const generateStaticParams = () => PASSEIOS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PASSEIOS.find((x) => x.slug === slug);
  return p ? { title: p.nome, description: p.resumo } : { title: "Passeio" };
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<main className="faixa pagina" />}>
      <Detalhe slug={slug} />
    </Suspense>
  );
}
