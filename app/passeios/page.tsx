import type { Metadata } from "next";
import { Suspense } from "react";
import Catalogo from "@/components/publico/Catalogo";

export const metadata: Metadata = { title: "Passeios" };

export default function Pagina() {
  return (
    <Suspense fallback={<main className="faixa pagina" />}>
      <Catalogo />
    </Suspense>
  );
}
