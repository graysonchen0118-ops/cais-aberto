"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { amortece, distancia, monta, projeta, sombra } from "./kit";
import { caixa, colete, mochila, palmeira, poste } from "./pecas";

export interface DadosVagas {
  total: number;
  vendidas: number;
  outras: number;
  minhas: number;
  seguradas: boolean;
  parado: boolean;
}

// Cada vaga é um objeto: colete no convés ou mochila na trilha. Quem escolhe vê o lugar sair da fila.
export default function VagasCena({ tipo, ...d }: DadosVagas & { tipo: "barco" | "terra" }) {
  const host = useRef<HTMLDivElement>(null);
  const dado = useRef<DadosVagas>(d);
  dado.current = d;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const st = monta(el, { ambiente: 0.6, exposicao: 1.08 });
    if (!st) {
      el.classList.add("sem-3d");
      return;
    }
    const { scene, renderer } = st;
    scene.add(new THREE.HemisphereLight("#ffffff", "#a9cdc9", st.alta ? 1.1 : 1.9));
    const sol = new THREE.DirectionalLight("#fff0d2", 2.3);
    sol.position.set(-4, 7, 5);
    if (renderer.shadowMap.enabled) {
      sol.castShadow = true;
      sol.shadow.mapSize.set(1024, 1024);
      sol.shadow.camera.left = sol.shadow.camera.bottom = -5;
      sol.shadow.camera.right = sol.shadow.camera.top = 5;
      sol.shadow.bias = -0.0008;
    }
    scene.add(sol);

    const total = Math.min(24, dado.current.total);
    const cols = total <= 8 ? 4 : total <= 12 ? 6 : 8;
    const linhas = Math.ceil(total / cols);
    const W = cols * 0.98 + 0.9;
    const P = linhas * 0.92 + 0.8;
    const chao = new THREE.Group();
    if (tipo === "barco") {
      const t1 = st.mat("#bb8755", { aspero: 0.8 });
      const t2 = st.mat("#aa774a", { aspero: 0.8 });
      const n = Math.round(W / 0.34);
      for (let i = 0; i < n; i++) chao.add(caixa(st, [W / n - 0.02, 0.12, P], [-W / 2 + (i + 0.5) * (W / n), -0.06, 0], i % 3 ? t1 : t2, 0.02));
      const branco = st.mat("#fbf6ea", { aspero: 0.5 });
      chao.add(caixa(st, [W + 0.2, 0.16, 0.12], [0, 0.02, P / 2 + 0.05], branco, 0.04));
      chao.add(caixa(st, [W + 0.2, 0.16, 0.12], [0, 0.02, -P / 2 - 0.05], branco, 0.04));
      for (const x of [-W / 2, W / 2]) {
        chao.add(poste(0.9, 0.05, [x, 0.4, -P / 2 - 0.05], branco));
      }
      chao.add(caixa(st, [W, 0.05, 0.05], [0, 0.82, -P / 2 - 0.05], st.mat("#e4573d", { aspero: 0.6 }), 0.02));
    } else {
      chao.add(caixa(st, [W, 0.16, P], [0, -0.08, 0], st.mat("#8fb56f", { aspero: 1 }), 0.08));
      chao.add(caixa(st, [W + 0.02, 0.22, P + 0.02], [0, -0.26, 0], st.mat("#8a6443", { aspero: 1 }), 0.08));
      for (const [x, h] of [[-W / 2 + 0.3, 1.5], [W / 2 - 0.3, 1.25]] as const) {
        const p = palmeira(st, h);
        p.position.set(x, 0, -P / 2 + 0.3);
        chao.add(p);
      }
    }
    projeta(chao, true, true);
    scene.add(chao);
    const s = sombra(W + 3, P + 2.6, 0.28);
    s.position.y = -0.4;
    scene.add(s);

    const C = { livre: new THREE.Color("#f3e4c8"), vendida: new THREE.Color("#2c7f88"), outra: new THREE.Color("#e9ad3d"), minha: new THREE.Color("#ee6647") };
    const pecas = Array.from({ length: total }, (_, i) => {
      const col = i % cols;
      const lin = Math.floor(i / cols);
      const naLinha = Math.min(cols, total - lin * cols);
      const tom = tipo === "barco" ? "#f3e4c8" : "#f3e4c8";
      const g = tipo === "barco" ? colete(st, tom) : mochila(st, st.mat(tom, { aspero: 0.8 }));
      g.scale.setScalar(tipo === "barco" ? 0.62 : 1.35);
      g.position.set((col - (naLinha - 1) / 2) * 0.98, 0.02, (lin - (linhas - 1) / 2) * 0.92);
      const mats: (THREE.Material & { color: THREE.Color })[] = [];
      g.traverse((x) => {
        const m = (x as THREE.Mesh).material as (THREE.Material & { color: THREE.Color }) | undefined;
        if (m?.color && m.color.getHexString() === "f3e4c8" && !mats.includes(m)) mats.push(m);
      });
      projeta(g);
      scene.add(g);
      return { g, mats, sobe: 0, gira: 0, cor: C.livre.clone() };
    });

    const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
    const ajusta = (w: number, h: number) => {
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
    };
    const { w, h } = st.medida();
    ajusta(w, h);
    st.aoMudar(ajusta);
    let alvo = 0;
    let px = 0;
    const move = (ev: PointerEvent) => (alvo = (ev.clientX / window.innerWidth) * 2 - 1);
    window.addEventListener("pointermove", move, { passive: true });

    st.laco((dt, t) => {
      const v = dado.current;
      const fator = total / Math.max(1, v.total);
      const vend = Math.round(v.vendidas * fator);
      const outras = Math.round(v.outras * fator);
      pecas.forEach((p, i) => {
        const vendida = i < vend;
        const outra = !vendida && i < vend + outras;
        const minha = !vendida && !outra && i < vend + outras + v.minhas;
        const cor = vendida ? C.vendida : outra ? C.outra : minha && !v.parado ? C.minha : C.livre;
        p.cor.lerp(cor, 1 - Math.exp(-7 * dt));
        p.mats.forEach((m) => m.color.copy(p.cor));
        p.sobe = amortece(p.sobe, minha && !v.parado ? (v.seguradas ? 0.5 : 0.22) : 0, 6, dt);
        p.g.position.y = 0.02 + p.sobe + (p.sobe > 0.05 && !st.reduce ? Math.sin(t * 2.4 + i) * 0.03 : 0);
        p.gira = amortece(p.gira, minha && v.seguradas ? Math.PI * 2 : 0, 3.4, dt);
        p.g.rotation.y = p.gira;
        p.g.rotation.z = amortece(p.g.rotation.z, v.parado ? 0.5 : 0, 4, dt);
      });
      px = amortece(px, st.reduce ? 0 : alvo, 2.4, dt);
      const a = -0.16 + px * 0.2;
      const dist = distancia(camara, W + 1.1, P * 0.62 + 1.9);
      camara.position.set(Math.sin(a) * dist, dist * 0.56, Math.cos(a) * dist * 0.83);
      camara.lookAt(0, 0.2, 0);
      renderer.render(scene, camara);
    });
    return () => {
      window.removeEventListener("pointermove", move);
      st.libera();
    };
  }, [tipo, d.total]);

  return <div ref={host} className="tela3d vagas3d" aria-hidden="true" />;
}
