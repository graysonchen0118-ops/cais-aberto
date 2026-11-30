import type { Metadata } from "next";
import Marco from "@/components/painel/Marco";

export const metadata: Metadata = { title: "Painel", robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Marco>{children}</Marco>;
}
