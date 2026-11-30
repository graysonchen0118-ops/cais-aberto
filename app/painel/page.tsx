import type { Metadata } from "next";
import DiaDoPasseio from "@/components/painel/DiaDoPasseio";

export const metadata: Metadata = { title: "Dia do passeio" };

export default function Pagina() {
  return <DiaDoPasseio />;
}
