import type { Metadata } from "next";
import Reservar from "@/components/publico/Reservar";

export const metadata: Metadata = { title: "Pagamento", robots: { index: false } };

export default async function Pagina({ params }: { params: Promise<{ trava: string }> }) {
  const { trava } = await params;
  return <Reservar travaId={trava} />;
}
