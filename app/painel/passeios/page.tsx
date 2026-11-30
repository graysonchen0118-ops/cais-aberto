import type { Metadata } from "next";
import Passeios from "@/components/painel/Passeios";

export const metadata: Metadata = { title: "Passeios" };

export default function Pagina() {
  return <Passeios />;
}
