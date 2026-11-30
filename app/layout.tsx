import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { Provedor } from "@/lib/loja";
import Cabecalho from "@/components/Cabecalho";
import Rodape from "@/components/Rodape";
import { Toasts } from "@/components/ui";

const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800", "900"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Cais Aberto: passeios em Paraty", template: "%s · Cais Aberto" },
  description: "Passeios de barco, cachoeira, trilha, cultura e comida em Paraty. Vagas reais e, se o dia mudar, você escolhe entre remarcar ou receber de volta.",
};

export const viewport: Viewport = { themeColor: "#0b3d48" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={nunito.className}>
        <Provedor>
          <Cabecalho />
          {children}
          <Rodape />
          <Toasts />
        </Provedor>
      </body>
    </html>
  );
}
