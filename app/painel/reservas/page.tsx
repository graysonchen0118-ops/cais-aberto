import type { Metadata } from "next";
import Reservas from "@/components/painel/Reservas";

export const metadata: Metadata = { title: "Reservas" };

export default function Pagina() {
  return <Reservas />;
}
