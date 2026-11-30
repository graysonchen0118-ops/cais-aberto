import type { Metadata } from "next";
import Repasses from "@/components/painel/Repasses";

export const metadata: Metadata = { title: "Repasses" };

export default function Pagina() {
  return <Repasses />;
}
