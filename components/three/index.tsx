"use client";

import dynamic from "next/dynamic";

// As cenas carregam só no navegador; enquanto isso fica um fundo com as cores do site.
const espera = (c: string) => {
  const Espera = () => <div className={`tela3d espera3d ${c}`} aria-hidden="true" />;
  return Espera;
};
export const Cais = dynamic(() => import("./CaisCena"), { ssr: false, loading: espera("cais3d") });
export const Vagas = dynamic(() => import("./VagasCena"), { ssr: false, loading: espera("vagas3d") });
export const Porto = dynamic(() => import("./PortoCena"), { ssr: false, loading: espera("porto3d") });
export const Colete = dynamic(() => import("./ColeteCena"), { ssr: false, loading: espera("colete3d") });
