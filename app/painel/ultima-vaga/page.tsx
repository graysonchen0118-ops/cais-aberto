import type { Metadata } from "next";
import UltimaVaga from "@/components/painel/UltimaVaga";

export const metadata: Metadata = { title: "Última vaga" };

export default function Pagina() {
  return <UltimaVaga />;
}
