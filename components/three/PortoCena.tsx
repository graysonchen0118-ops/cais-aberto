"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { StatusSaida } from "@/lib/tipos";
import { amortece, color, distancia, monta, projeta } from "./kit";
import { agua, caixa, CORES, escuna, flutua, ilha, poste } from "./pecas";

export interface BarcoNoPorto {
  id: string;
  status: StatusSaida;
}

const BANDEIRA: Record<StatusSaida, string> = { prevista: "#f3c14b", confirmada: "#3f9b6c", cancelada: "#d2463a", realizada: "#2c7f88" };

// O porto do dia: cada barco é uma saída. Confirmada ela navega, parada ela fica amarrada, realizada ela volta.
export default function PortoCena({ barcos, ativo, mar }: { barcos: BarcoNoPorto[]; ativo: string | null; mar: number }) {
  const host = useRef<HTMLDivElement>(null);
  const dado = useRef({ barcos, ativo, mar });
  dado.current = { barcos, ativo, mar };
  const chave = barcos.map((b) => b.id).join("|");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const st = monta(el, { ambiente: 0.55, exposicao: 1.06 });
    if (!st) {
      el.classList.add("sem-3d");
      return;
    }
    const { scene, renderer } = st;
    scene.fog = new THREE.Fog("#cfe6e4", 20, 46);
    scene.add(new THREE.HemisphereLight("#f4fffd", "#4b9492", st.alta ? 1.05 : 1.8));
    const sol = new THREE.DirectionalLight("#ffeccb", 2.3);
    sol.position.set(-6, 10, 6);
    if (renderer.shadowMap.enabled) {
      sol.castShadow = true;
      sol.shadow.mapSize.set(1024, 1024);
      sol.shadow.camera.left = sol.shadow.camera.bottom = -11;
      sol.shadow.camera.right = sol.shadow.camera.top = 11;
      sol.shadow.bias = -0.001;
    }
    scene.add(sol);
    const a = agua(st, 40, 26, { raso: color("--agua-clara", "#5cc3bd"), fundo: color("--agua", "#0e7c86") });
    a.malha.position.z = -3;
    scene.add(a.malha);
    [[-9, -12, 3.4, 2.1, 1], [0.5, -13.5, 4.2, 2.7, 3], [10, -12, 3.6, 2.2, 5]].forEach(([x, z, r, hh, s]) => {
      const i = ilha(st, r, hh, "#3f8a63", s);
      i.position.set(x, -0.1, z);
      scene.add(i);
    });

    const ids = dado.current.barcos.map((b) => b.id);
    const n = Math.max(1, ids.length);
    const vao = Math.min(3.1, 15 / n);
    const largura = Math.max(10, n * vao + 2);
    const cais = new THREE.Group();
    const t1 = st.mat("#b98553", { aspero: 0.85 });
    const estaca = st.mat("#6e4a2e", { aspero: 0.9 });
    cais.add(caixa(st, [largura, 0.14, 1.3], [0, 0.62, 4.2], t1, 0.04));
    for (let i = 0; i <= n; i++) {
      const x = (i - n / 2) * vao;
      cais.add(caixa(st, [0.34, 0.1, 2.9], [x, 0.58, 2.3], t1, 0.03));
      cais.add(poste(1.5, 0.1, [x, 0.2, 0.95], estaca));
    }
    projeta(cais);
    scene.add(cais);

    const pecas = ids.map((id, i) => {
      const g = escuna(st, CORES[i % CORES.length], true);
      g.scale.setScalar(Math.min(0.72, vao * 0.27));
      const x = (i - (n - 1) / 2) * vao;
      g.position.set(x, 0, 1.9);
      g.rotation.y = Math.PI / 2;
      const pano = st.mat(BANDEIRA.prevista, { aspero: 0.7, lado: THREE.DoubleSide });
      const bandeira = caixa(st, [0.78, 0.44, 0.03], [1.6, 2.36, 0], pano, 0);
      g.add(bandeira);
      projeta(g);
      scene.add(g);
      const anel = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.16, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0, depthWrite: false }));
      anel.scale.setScalar(vao * 0.5);
      scene.add(anel);
      return { id, g, pano, bandeira, anel, x, cx: x, cz: 1.9, rot: Math.PI / 2, cor: new THREE.Color(BANDEIRA.prevista), pronto: false };
    });

    const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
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

    let forca = dado.current.mar;
    let fase = 0;
    st.laco((dt, t) => {
      const v = dado.current;
      forca = amortece(forca, v.mar, 1.6, dt);
      fase += dt * (st.reduce ? 0 : 0.7 + forca * 0.5);
      a.anima(fase, forca);
      pecas.forEach((p, i) => {
        const b = v.barcos.find((q) => q.id === p.id);
        const status = b?.status ?? "prevista";
        const fora = status === "confirmada";
        const mx = fora ? p.x * 0.82 + Math.sin(i * 2.1) * 0.5 : p.x;
        const mz = fora ? -3.6 - (i % 3) * 1.5 : 1.9;
        const mr = fora ? Math.PI / 2 + Math.sin(i * 1.7) * 0.4 : Math.PI / 2;
        const k = p.pronto ? 1 : 1000;
        p.cx = amortece(p.cx, mx, 1.0 * k, dt);
        p.cz = amortece(p.cz, mz, 1.0 * k, dt);
        p.rot = amortece(p.rot, mr, 1.4 * k, dt);
        p.cor.lerp(new THREE.Color(BANDEIRA[status]), 1 - Math.exp(-5 * dt));
        p.pano.color.copy(p.cor);
        p.pronto = true;
        p.g.position.x = p.cx;
        p.g.position.z = p.cz;
        p.g.rotation.y = p.rot;
        flutua(p.g, fase, forca * 0.75, 0.16);
        p.bandeira.rotation.y = st.reduce ? 0 : Math.sin(t * 3 + i) * 0.18;
        const m = p.anel.material as THREE.MeshBasicMaterial;
        m.opacity = amortece(m.opacity, v.ativo === p.id ? 0.95 : 0, 6, dt);
        p.anel.visible = m.opacity > 0.02;
        p.anel.position.set(p.cx, 0.62 + forca * 0.3, p.cz);
      });
      px = amortece(px, st.reduce ? 0 : alvo, 2.2, dt);
      const dist = distancia(camara, largura + 0.6, 6.4);
      camara.position.set(px * 1.3, dist * 0.4 + 0.8, dist * 0.86 + 1.2);
      camara.lookAt(px * 0.3, 0.5, -0.9);
      renderer.render(scene, camara);
    });
    return () => {
      window.removeEventListener("pointermove", move);
      st.libera();
    };
  }, [chave]);

  return <div ref={host} className="tela3d porto3d" aria-hidden="true" />;
}
