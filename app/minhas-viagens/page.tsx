import type { Metadata } from "next";
import MinhasViagens from "@/components/publico/MinhasViagens";

export const metadata: Metadata = { title: "Minhas viagens", robots: { index: false } };

export default function Pagina() {
  return <MinhasViagens />;
}
