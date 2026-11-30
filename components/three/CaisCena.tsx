"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { amortece, color, distancia, monta, projeta, sombra } from "./kit";
import { agua, caixa, CORES, escuna, flutua, ilha, palmeira, poste } from "./pecas";

export type Rumo = "cais" | "sai" | "fica";

// O cais visto de quem espera o barco. Com mar calmo a escuna sai; com mar agitado ela fica amarrada.
export default function CaisCena({ mar, rumo }: { mar: number; rumo: Rumo }) {
  const host = useRef<HTMLDivElement>(null);
  const dado = useRef({ mar, rumo });
  dado.current = { mar, rumo };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const st = monta(el, { ambiente: 0.55, exposicao: 1.08 });
    if (!st) {
      el.classList.add("sem-3d");
      return;
    }
    const { scene, renderer } = st;
    const ceuClaro = new THREE.Color("#cfeceb");
    const ceuEscuro = new THREE.Color("#8fa9ad");
    const neblina = new THREE.Fog(ceuClaro.clone(), 15, 46);
    scene.fog = neblina;
    const hemi = new THREE.HemisphereLight("#f4fffd", "#3f8f8f", st.alta ? 1.0 : 1.7);
    scene.add(hemi);
    const sol = new THREE.DirectionalLight("#ffe7bf", 2.6);
    sol.position.set(-7, 9, 5);
    if (renderer.shadowMap.enabled) {
      sol.castShadow = true;
      sol.shadow.mapSize.set(1536, 1536);
      sol.shadow.camera.left = sol.shadow.camera.bottom = -10;
      sol.shadow.camera.right = sol.shadow.camera.top = 10;
      sol.shadow.bias = -0.0008;
      sol.shadow.radius = 4;
    }
    scene.add(sol);

    const a = agua(st, 46, 34, { raso: color("--agua-clara", "#5cc3bd"), fundo: color("--agua", "#0e7c86") });
    a.malha.position.z = -5;
    const superficie = new THREE.Group();
    superficie.add(a.malha);
    scene.add(superficie);

    // Ilhas em três distâncias
    const ilhas: [number, number, number, number, string, number][] = [
      [-13, -19, 5, 1.7, "#3f8a63", 1],
      [-5, -21, 5.6, 1.9, "#4f9a78", 2.4],
      [6.5, -18, 5.2, 3.4, "#3d8560", 4.1],
      [13.5, -15, 4, 2.6, "#357a58", 5.2],
      [19, -12, 3, 1.9, "#2f7352", 6.6],
    ];
    ilhas.forEach(([x, z, r, h, tom, s]) => {
      const i = ilha(st, r, h, tom, s);
      i.position.set(x, -0.12, z);
      scene.add(i);
    });

    // Cais de madeira
    const tabua = st.mat("#b98553", { aspero: 0.85 });
    const tabua2 = st.mat("#a87446", { aspero: 0.85 });
    const estaca = st.mat("#6e4a2e", { aspero: 0.9 });
    const cais = new THREE.Group();
    for (let i = 0; i < 24; i++) cais.add(caixa(st, [0.36, 0.1, 2.1], [-4.4 + i * 0.39, 0.62, 0], i % 3 ? tabua : tabua2, 0.02));
    for (const z of [-0.98, 0.98]) for (let i = 0; i < 6; i++) cais.add(poste(i % 2 ? 2.1 : 1.6, 0.1, [-4.2 + i * 1.78, i % 2 ? 0.28 : 0.04, z], estaca));
    const corda = st.mat("#eadfc4", { aspero: 1 });
    for (const i of [1, 3]) {
      const c = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16).rotateX(Math.PI / 2), corda);
      c.position.set(-4.2 + i * 1.78, 1.08, 0.98);
      cais.add(c);
    }
    // Lanterna, caixote e colete pendurado
    const ferro = st.mat("#20404a", { aspero: 0.5, metal: 0.4 });
    const luz = st.mat("#ffe2a0", { emissivo: "#ffc65c", brilho: 0.55 });
    for (const x of [-3.3, 3.8]) {
      cais.add(poste(1.7, 0.035, [x, 1.5, -0.78], ferro));
      cais.add(caixa(st, [0.2, 0.28, 0.2], [x, 2.42, -0.78], luz, 0.04));
      cais.add(caixa(st, [0.28, 0.05, 0.28], [x, 2.59, -0.78], ferro, 0.02));
    }
    cais.add(caixa(st, [0.62, 0.42, 0.5], [2.6, 0.89, -0.5], tabua2, 0.03));
    cais.add(caixa(st, [0.4, 0.3, 0.36], [2.0, 0.83, -0.55], st.mat("#e8a13a", { aspero: 0.8 }), 0.03));
    cais.position.set(3.2, 0, 2.5);
    cais.rotation.y = -0.16;
    projeta(cais);
    scene.add(cais);
    const sc = sombra(11, 4, 0.3);
    sc.position.set(3.2, 0.2, 2.8);
    scene.add(sc);

    // Pedaço de praia com palmeiras, à direita
    const areia = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.6, 0.9, 26), st.mat("#ead9b4", { aspero: 1 }));
    areia.position.set(10.6, 0.14, 1.2);
    areia.scale.z = 0.8;
    areia.receiveShadow = true;
    scene.add(areia);
    [[9.3, 0.5, 2.5], [10.8, -0.4, 3.1], [12.0, 1.5, 2.2]].forEach(([x, z, h], i) => {
      const p = palmeira(st, h);
      p.position.set(x, 0.55, z);
      p.rotation.y = i * 1.7;
      projeta(p);
      scene.add(p);
    });

    const principal = escuna(st, CORES[0]);
    principal.position.set(1.2, 0, -0.1);
    principal.rotation.y = Math.PI;
    projeta(principal);
    scene.add(principal);
    const outras = [
      { b: escuna(st, CORES[2], true), x: 7.4, z: -3.6, r: 2.7, e: 0.8 },
      { b: escuna(st, CORES[4], true), x: 1.4, z: -10.5, r: 0.5, e: 0.8 },
    ];
    outras.forEach(({ b, x, z, r, e }) => {
      b.position.set(x, 0, z);
      b.rotation.y = r;
      b.scale.setScalar(e);
      projeta(b, true, false);
      scene.add(b);
    });
    const boias = [[-1.6, 1.6], [-0.6, -5.4], [5.6, -6.6]].map(([x, z], i) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), st.mat(i % 2 ? "#f3c14b" : "#e4573d", { aspero: 0.5 })));
      g.add(poste(0.5, 0.025, [0, 0.36, 0], ferro, 6));
      g.position.set(x, 0, z);
      scene.add(g);
      return g;
    });

    // Chuva: riscos finos que só aparecem com o mar agitado
    const NG = st.pequeno ? 90 : 170;
    const gotas = new Float32Array(NG * 6);
    const semeia = (i: number, y?: number) => {
      const x = -13 + Math.random() * 26;
      const z = -9 + Math.random() * 13;
      const h = y ?? Math.random() * 9;
      gotas.set([x, h, z, x - 0.06, h + 0.32, z], i * 6);
    };
    for (let i = 0; i < NG; i++) semeia(i);
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute("position", new THREE.BufferAttribute(gotas, 3));
    const gMat = new THREE.LineBasicMaterial({ color: "#e6f4f4", transparent: true, opacity: 0, fog: false });
    const chuva = new THREE.LineSegments(gGeo, gMat);
    chuva.frustumCulled = false;
    scene.add(chuva);

    const camara = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    const ajusta = (w: number, h: number) => {
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
    };
    const { w, h } = st.medida();
    ajusta(w, h);
    st.aoMudar(ajusta);

    let px = 0;
    let py = 0;
    let ax = 0;
    let ay = 0;
    const move = (ev: PointerEvent) => {
      ax = (ev.clientX / window.innerWidth) * 2 - 1;
      ay = (ev.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });

    let forca = dado.current.mar;
    let bx = 1.2;
    let bz = -0.1;
    let giro = Math.PI;
    let fase = 0;
    let passou = 0;
    st.laco((dt) => {
      const d = dado.current;
      forca = amortece(forca, d.mar, 1.7, dt);
      // A fase anda mais rápido com o mar bravo, sem dar salto quando ele muda.
      fase += dt * (st.reduce ? 0 : 0.75 + forca * 0.65);
      a.anima(fase, forca);

      const meta = d.rumo === "sai" ? [0.9, -4.2, Math.PI * 0.9] : [1.2, -0.1, Math.PI];
      bx = amortece(bx, meta[0], d.rumo === "sai" ? 0.5 : 1.2, dt);
      bz = amortece(bz, meta[1], d.rumo === "sai" ? 0.42 : 1.2, dt);
      giro = amortece(giro, meta[2], 1.1, dt);
      principal.position.x = bx;
      principal.position.z = bz;
      principal.rotation.y = giro;
      flutua(principal, fase, forca, 0.22);
      outras.forEach(({ b, r }) => {
        b.rotation.y = r;
        flutua(b, fase, forca, 0.14);
      });
      boias.forEach((b) => flutua(b, fase, forca, 0.06));

      neblina.color.copy(ceuClaro).lerp(ceuEscuro, forca);
      neblina.near = 15 - forca * 5;
      neblina.far = 46 - forca * 12;
      sol.intensity = 2.6 - forca * 1.75;
      sol.color.set("#ffe7bf").lerp(new THREE.Color("#c9dbe0"), forca);
      hemi.intensity = (st.alta ? 1.0 : 1.7) - forca * 0.25;
      gMat.opacity = Math.max(0, forca - 0.35) * 0.7;
      chuva.visible = gMat.opacity > 0.02;
      if (chuva.visible && !st.reduce) {
        for (let i = 0; i < NG; i++) {
          const k = i * 6;
          gotas[k + 1] -= dt * 12;
          gotas[k + 4] -= dt * 12;
          gotas[k] += dt * 2;
          gotas[k + 3] += dt * 2;
          if (gotas[k + 1] < 0) semeia(i, 8 + Math.random() * 2);
        }
        gGeo.attributes.position.needsUpdate = true;
      }

      passou = amortece(passou, Math.min(1, window.scrollY / Math.max(1, window.innerHeight)), 4, dt);
      px = amortece(px, st.reduce ? 0 : ax, 2.2, dt);
      py = amortece(py, st.reduce ? 0 : ay, 2.2, dt);
      const larga = camara.aspect > 1.15;
      const dist = larga ? Math.max(10.6, distancia(camara, 13.4, 6)) : distancia(camara, 8.6, 5.4);
      const alvoX = larga ? -2.1 : 1.7;
      camara.position.set(alvoX + px * 1.1 - 0.6, 3.5 - py * 0.35 + passou * 2.6, dist - passou * 2.2);
      camara.lookAt(alvoX + px * 0.25, larga ? 1.35 - passou * 0.8 : 1.15, -2.2);
      renderer.render(scene, camara);
    });
    return () => {
      window.removeEventListener("pointermove", move);
      st.libera();
    };
  }, []);

  return <div ref={host} className="tela3d cais3d" aria-hidden="true" />;
}
