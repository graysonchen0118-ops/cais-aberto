"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { amortece, distancia, monta, projeta, sombra } from "./kit";
import { caixa, colete, poste } from "./pecas";

// O último colete do barco fica no meio do cais e vai para quem chegou primeiro.
export default function ColeteCena({ dono }: { dono: "esquerda" | "direita" | null }) {
  const host = useRef<HTMLDivElement>(null);
  const dado = useRef(dono);
  dado.current = dono;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const st = monta(el, { ambiente: 0.6, exposicao: 1.08 });
    if (!st) {
      el.classList.add("sem-3d");
      return;
    }
    const { scene, renderer } = st;
    scene.add(new THREE.HemisphereLight("#ffffff", "#9cc9c5", st.alta ? 1.1 : 1.9));
    const sol = new THREE.DirectionalLight("#fff0d2", 2.4);
    sol.position.set(-3, 6, 5);
    if (renderer.shadowMap.enabled) {
      sol.castShadow = true;
      sol.shadow.mapSize.set(1024, 1024);
      sol.shadow.bias = -0.0008;
    }
    scene.add(sol);
    const chao = new THREE.Group();
    const t1 = st.mat("#bb8755", { aspero: 0.82 });
    const t2 = st.mat("#a87446", { aspero: 0.82 });
    for (let i = 0; i < 15; i++) chao.add(caixa(st, [0.38, 0.12, 2], [-2.8 + i * 0.4, -0.06, 0], i % 3 ? t1 : t2, 0.02));
    const estaca = st.mat("#6e4a2e", { aspero: 0.9 });
    for (const x of [-2.9, -1, 1, 2.9]) chao.add(poste(1.1, 0.09, [x, 0.12, -1], estaca));
    const prego = st.mat("#f3c14b", { aspero: 0.5 });
    for (const x of [-1.9, 1.9]) chao.add(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.08, 28), prego).translateX(x).translateY(0.03).translateZ(0.2));
    projeta(chao);
    scene.add(chao);
    const s = sombra(8, 4.4, 0.28);
    s.position.y = -0.2;
    scene.add(s);
    const c = colete(st);
    c.scale.setScalar(1.12);
    projeta(c);
    scene.add(c);

    const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
    const ajusta = (w: number, h: number) => {
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
    };
    const { w, h } = st.medida();
    ajusta(w, h);
    st.aoMudar(ajusta);
    let x = 0;
    let giro = 0;
    st.laco((dt, t) => {
      const alvo = dado.current === "esquerda" ? -1.9 : dado.current === "direita" ? 1.9 : 0;
      x = amortece(x, alvo, 3.6, dt);
      const longe = Math.min(1, Math.abs(alvo - x) / 1.9);
      giro = amortece(giro, (alvo / 1.9) * 0.3, 3, dt);
      c.position.set(x, 0.12 + longe * 0.75 + (dado.current || st.reduce ? 0 : 0.1 + Math.sin(t * 2) * 0.06), 0.2);
      c.rotation.y = giro + (st.reduce || dado.current ? 0 : Math.sin(t * 0.8) * 0.35);
      c.rotation.z = (alvo - x) * -0.12;
      const d = distancia(camara, 6.6, 2.5);
      camara.position.set(0, 1.5 + d * 0.2, d);
      camara.lookAt(0, 0.62, 0);
      renderer.render(scene, camara);
    });
    return () => st.libera();
  }, []);

  return <div ref={host} className="tela3d colete3d" aria-hidden="true" />;
}
