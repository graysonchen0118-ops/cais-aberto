import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Palco } from "./kit";
import { altura } from "./ondas";

type V3 = [number, number, number];

export function caixa(st: Palco, t: V3, p: V3, m: THREE.Material, r = 0.03) {
  const g = r > 0 && st.alta ? new RoundedBoxGeometry(t[0], t[1], t[2], 2, Math.min(r, t[0] / 3, t[1] / 3, t[2] / 3)) : new THREE.BoxGeometry(...t);
  const x = new THREE.Mesh(g, m);
  x.position.set(...p);
  return x;
}

export function poste(h: number, r: number, p: V3, m: THREE.Material, lados = 8) {
  const x = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, lados), m);
  x.position.set(...p);
  return x;
}

/** Casco feito de seções: popa larga, meio cheio e proa fina que sobe. De v = de a v = ate sai uma faixa. */
function casco(C: number, L: number, H: number, de: number, ate: number, folga = 1) {
  const NS = 22;
  const NV = 5;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= NS; i++) {
    const u = i / NS;
    const boca = (u < 0.45 ? 0.8 + 0.2 * Math.sin((u / 0.45) * (Math.PI / 2)) : Math.cos(((u - 0.45) / 0.55) ** 1.5 * (Math.PI / 2))) * (L / 2) + 0.012;
    const sobe = 0.16 * H * (1 - u) ** 2 + 0.62 * H * Math.max(0, (u - 0.5) / 0.5) ** 2;
    const avanco = 0.42 * Math.max(0, (u - 0.6) / 0.4);
    for (const lado of [-1, 1])
      for (let j = 0; j <= NV; j++) {
        const v = de + ((ate - de) * j) / NV;
        const y = -0.42 * H + v * (H + sobe);
        const z = lado * boca * Math.sin((0.16 + 0.84 * v ** 0.7) * (Math.PI / 2)) * folga;
        pos.push((u - 0.5) * C + avanco * v, y, z);
      }
  }
  const porSecao = (NV + 1) * 2;
  for (let i = 0; i < NS; i++)
    for (let l = 0; l < 2; l++)
      for (let j = 0; j < NV; j++) {
        const a = i * porSecao + l * (NV + 1) + j;
        const b = a + porSecao;
        if (l === 0) idx.push(a, a + 1, b, b, a + 1, b + 1);
        else idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
  // Fecha a popa
  for (let j = 0; j < NV; j++) {
    const e = j;
    const d = NV + 1 + j;
    idx.push(e, d, e + 1, d, d + 1, e + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export interface CoresBarco {
  casco: string;
  faixa: string;
  teto: string;
}

export const CORES: CoresBarco[] = [
  { casco: "#f4f1e6", faixa: "#e4573d", teto: "#1d7f8c" },
  { casco: "#2f8f9d", faixa: "#f3c14b", teto: "#f4f1e6" },
  { casco: "#f0c04a", faixa: "#1d6f8c", teto: "#e4573d" },
  { casco: "#d9523c", faixa: "#f7efe0", teto: "#2f7f5f" },
  { casco: "#5c9f6b", faixa: "#f7efe0", teto: "#f0b23e" },
];

/** Escuna de passeio: casco de madeira pintado, toldo, bancos, mastro e bandeirinhas. */
export function escuna(st: Palco, cores: CoresBarco, simples = false) {
  const g = new THREE.Group();
  const pintura = st.mat(cores.casco, { aspero: 0.42, verniz: 0.5, lado: THREE.DoubleSide });
  const faixa = st.mat(cores.faixa, { aspero: 0.5, lado: THREE.DoubleSide });
  const madeira = st.mat("#a8703f", { aspero: 0.7 });
  const escura = st.mat("#6b4327", { aspero: 0.65 });
  const teto = st.mat(cores.teto, { aspero: 0.8 });
  const C = 4.4;
  const L = 1.36;
  const H = 0.66;

  g.add(new THREE.Mesh(casco(C, L, H, 0, 0.8), pintura));
  g.add(new THREE.Mesh(casco(C, L, H, 0.8, 1, 1.02), faixa));
  g.add(new THREE.Mesh(casco(C, L, H, 0, 0.3, 1.012), st.mat("#7e2f2a", { aspero: 0.8, lado: THREE.DoubleSide })));

  // Convés
  const forma = new THREE.Shape();
  const borda: [number, number][] = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const boca = (u < 0.45 ? 0.8 + 0.2 * Math.sin((u / 0.45) * (Math.PI / 2)) : Math.cos(((u - 0.45) / 0.55) ** 1.5 * (Math.PI / 2))) * (L / 2) * 0.95;
    borda.push([(u - 0.5) * C + 0.3 * Math.max(0, (u - 0.6) / 0.4), boca]);
  }
  forma.moveTo(borda[0][0], -borda[0][1]);
  borda.forEach(([x, b]) => forma.lineTo(x, -b));
  [...borda].reverse().forEach(([x, b]) => forma.lineTo(x, b));
  const conves = new THREE.Mesh(new THREE.ShapeGeometry(forma).rotateX(-Math.PI / 2), madeira);
  conves.position.y = 0.3;
  g.add(conves);

  // Cabine na popa
  g.add(caixa(st, [0.78, 0.6, 0.84], [-1.52, 0.6, 0], st.mat("#fbf6ea", { aspero: 0.6 }), 0.05));
  g.add(caixa(st, [0.9, 0.07, 1.0], [-1.52, 0.94, 0], teto, 0.03));
  const vidro = st.mat("#2c5d6b", { aspero: 0.15, verniz: 0.9, emissivo: "#ffd48a", brilho: 0.18 });
  for (const z of [-0.43, 0.43]) g.add(caixa(st, [0.46, 0.22, 0.02], [-1.5, 0.68, z], vidro, 0));
  g.add(caixa(st, [0.02, 0.22, 0.5], [-1.125, 0.68, 0], vidro, 0));

  // Toldo sobre os bancos
  const pes: V3[] = [[-0.95, 0.68, -0.52], [-0.95, 0.68, 0.52], [0.95, 0.68, -0.48], [0.95, 0.68, 0.48]];
  pes.forEach((p) => g.add(poste(0.78, 0.022, p, escura, 6)));
  const arco = new THREE.PlaneGeometry(2.2, 1.24, 1, 12).rotateX(-Math.PI / 2);
  const pa = arco.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) pa.setY(i, Math.cos((pa.getZ(i) / 0.62) * (Math.PI / 2)) * 0.2);
  arco.computeVertexNormals();
  const lona = new THREE.Mesh(arco, st.mat(cores.teto, { aspero: 0.85, lado: THREE.DoubleSide }));
  lona.position.set(0, 1.05, 0);
  g.add(lona);

  if (!simples) {
    for (let i = 0; i < 4; i++)
      for (const z of [-0.3, 0.3]) {
        g.add(caixa(st, [0.26, 0.07, 0.4], [-0.66 + i * 0.44, 0.46, z], escura, 0.015));
        g.add(caixa(st, [0.05, 0.26, 0.4], [-0.8 + i * 0.44, 0.58, z], madeira, 0.015));
      }
    const boia = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 18), st.mat("#f26a3d", { aspero: 0.6 }));
    boia.position.set(-1.1, 0.5, 0.52);
    g.add(boia);
  }

  // Mastro e bandeirinhas
  g.add(poste(2.3, 0.032, [1.18, 1.42, 0], escura, 8));
  g.add(poste(1.2, 0.018, [1.18, 2.0, 0], escura, 6).rotateX(Math.PI / 2));
  const bandeiras = new THREE.Group();
  const tons = ["#e4573d", "#f3c14b", "#2f8f9d", "#f7efe0", "#5c9f6b"];
  const a = new THREE.Vector3(1.18, 2.52, 0);
  const b = new THREE.Vector3(-1.5, 1.0, 0);
  for (let i = 1; i < 11; i++) {
    const k = i / 11;
    const p = a.clone().lerp(b, k);
    p.y -= Math.sin(k * Math.PI) * 0.16;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.17, 3), st.mat(tons[i % tons.length], { aspero: 0.8, lado: THREE.DoubleSide }));
    f.position.copy(p);
    f.rotation.x = Math.PI;
    f.scale.z = 0.12;
    bandeiras.add(f);
  }
  g.add(bandeiras);
  return g;
}

/** Água em facetas, com a mesma função de altura que balança os barcos. Cada face tem uma cor só. */
export function agua(st: Palco, w: number, d: number, cores: { raso: string; fundo: string }) {
  const nx = st.alta && !st.pequeno ? 76 : 50;
  const nz = st.alta && !st.pequeno ? 54 : 34;
  const grade = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2);
  const pg = grade.attributes.position as THREE.BufferAttribute;
  const indices = grade.index!.array;
  // Tira a regularidade da malha, menos nas bordas.
  for (let i = 0; i < pg.count; i++) {
    const cx = i % (nx + 1);
    const cz = Math.floor(i / (nx + 1));
    if (cx === 0 || cz === 0 || cx === nx || cz === nz) continue;
    pg.setX(i, pg.getX(i) + Math.sin(i * 12.9898) * (w / nx) * 0.24);
    pg.setZ(i, pg.getZ(i) + Math.cos(i * 78.233) * (d / nz) * 0.24);
  }
  const n = indices.length;
  const pos = new Float32Array(n * 3);
  const cor = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    pos[k * 3] = pg.getX(indices[k]);
    pos[k * 3 + 2] = pg.getZ(indices[k]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(cor, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
  const material = st.alta
    ? new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.25, flatShading: true })
    : new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: new THREE.Color("#4f8f95"), flatShading: true });
  const malha = new THREE.Mesh(geo, material);
  malha.frustumCulled = false;
  malha.receiveShadow = true;
  const alturas = new Float32Array(pg.count);
  const raso = new THREE.Color(cores.raso);
  const fundo = new THREE.Color(cores.fundo);
  const bravo = new THREE.Color("#1f5461");
  const espuma = new THREE.Color("#f1f8f5");
  const c = new THREE.Color();
  grade.dispose();
  return {
    malha,
    anima(t: number, mar: number) {
      for (let i = 0; i < pg.count; i++) alturas[i] = altura(pg.getX(i), pg.getZ(i), t, mar);
      for (let k = 0; k < n; k += 3) {
        const ya = alturas[indices[k]];
        const yb = alturas[indices[k + 1]];
        const yc = alturas[indices[k + 2]];
        pos[k * 3 + 1] = ya;
        pos[k * 3 + 4] = yb;
        pos[k * 3 + 7] = yc;
        const y = (ya + yb + yc) / 3;
        const z = (pos[k * 3 + 2] + pos[k * 3 + 5] + pos[k * 3 + 8]) / 3;
        c.copy(fundo).lerp(raso, Math.min(1, Math.max(0, (z + d * 0.42) / (d * 0.8) + y * 1.1)));
        c.lerp(bravo, mar * 0.74);
        // Só a crista mais alta quebra, e em pedaços.
        const crista = y - 0.4 + Math.sin(k * 3.7) * 0.11;
        if (mar > 0.2 && crista > 0) c.lerp(espuma, Math.min(0.92, crista * 4.6 * mar));
        for (let v = 0; v < 3; v++) {
          cor[(k + v) * 3] = c.r;
          cor[(k + v) * 3 + 1] = c.g;
          cor[(k + v) * 3 + 2] = c.b;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
    },
  };
}

/** O barco acompanha a onda embaixo dele: sobe, inclina e volta. */
export function flutua(b: THREE.Object3D, t: number, mar: number, base = 0.1) {
  const { x, z } = b.position;
  const d = 0.9;
  b.position.y = base + altura(x, z, t, mar) * 0.85;
  const frente = altura(x + d, z, t, mar) - altura(x - d, z, t, mar);
  const lado = altura(x, z + d * 0.6, t, mar) - altura(x, z - d * 0.6, t, mar);
  const c = Math.cos(b.rotation.y);
  const s = Math.sin(b.rotation.y);
  b.rotation.order = "YXZ";
  b.rotation.z = Math.atan2(frente * c - lado * s, 2 * d) * 0.8;
  b.rotation.x = -Math.atan2(lado * c + frente * s, 1.2 * d) * 0.55;
}

/** Ilha de pedra e mata, em poucas facetas. */
export function ilha(st: Palco, r: number, h: number, tom: string, semente: number) {
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1, st.alta ? 3 : 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const k = 1 + 0.13 * Math.sin(x * 5 + semente) + 0.1 * Math.sin(z * 7 + semente * 2) + 0.06 * Math.sin(y * 11 + semente);
    p.setXYZ(i, x * k * r, Math.max(-0.1, y * k) * h, z * k * r * 0.72);
  }
  geo.computeVertexNormals();
  const mata = new THREE.Mesh(geo, st.alta ? new THREE.MeshStandardMaterial({ color: tom, roughness: 1, flatShading: true }) : new THREE.MeshLambertMaterial({ color: tom, flatShading: true }));
  g.add(mata);
  const pedra = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.1, 0.28, 22), st.mat("#b9a98c", { aspero: 1 }));
  pedra.scale.z = 0.74;
  g.add(pedra);
  return g;
}

export function palmeira(st: Palco, h = 1.6) {
  const g = new THREE.Group();
  const tronco = st.mat("#9b7650", { aspero: 0.95 });
  let x = 0;
  for (let i = 0; i < 5; i++) {
    const s = poste(h / 5 + 0.03, 0.05 - i * 0.004, [x, (i + 0.5) * (h / 5), 0], tronco, 7);
    s.rotation.z = -0.05 * i;
    x += 0.014 * i;
    g.add(s);
  }
  const folha = st.mat("#3f8a57", { aspero: 0.85, lado: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.86, 4), folha);
    f.scale.z = 0.2;
    f.position.set(x + Math.cos(a) * 0.36, h - 0.04, Math.sin(a) * 0.36);
    f.rotation.set(0, -a, -Math.PI / 2 - 0.5, "YXZ");
    g.add(f);
  }
  return g;
}

/** Colete salva-vidas: um molde só, com gola em V, cavas e duas fitas. */
export function colete(st: Palco, tom = "#f0683a") {
  const g = new THREE.Group();
  const f = new THREE.Shape();
  f.moveTo(-0.36, 0.04);
  f.quadraticCurveTo(-0.4, 0.04, -0.4, 0.12);
  f.lineTo(-0.4, 0.5);
  f.quadraticCurveTo(-0.25, 0.64, -0.33, 0.98);
  f.quadraticCurveTo(-0.33, 1.08, -0.24, 1.08);
  f.quadraticCurveTo(-0.15, 1.08, -0.14, 0.98);
  f.quadraticCurveTo(-0.1, 0.78, -0.012, 0.66);
  f.lineTo(0.012, 0.66);
  f.quadraticCurveTo(0.1, 0.78, 0.14, 0.98);
  f.quadraticCurveTo(0.15, 1.08, 0.24, 1.08);
  f.quadraticCurveTo(0.33, 1.08, 0.33, 0.98);
  f.quadraticCurveTo(0.25, 0.64, 0.4, 0.5);
  f.lineTo(0.4, 0.12);
  f.quadraticCurveTo(0.4, 0.04, 0.36, 0.04);
  f.closePath();
  const geo = new THREE.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.035, bevelSegments: st.alta ? 4 : 2, curveSegments: st.alta ? 8 : 4 });
  geo.translate(0, 0, -0.06);
  g.add(new THREE.Mesh(geo, st.mat(tom, { aspero: 0.78 })));
  const preto = st.mat("#17323a", { aspero: 0.6 });
  const claro = st.mat("#fffdf7", { aspero: 0.5 });
  g.add(caixa(st, [0.02, 0.6, 0.27], [0, 0.34, 0], preto, 0));
  for (const y of [0.17, 0.42]) {
    g.add(caixa(st, [0.885, 0.06, 0.275], [0, y, 0], preto, 0));
    g.add(caixa(st, [0.12, 0.1, 0.3], [0, y, 0], claro, 0));
  }
  for (const s of [-1, 1]) g.add(caixa(st, [0.13, 0.05, 0.265], [s * 0.235, 0.9, 0], claro, 0));
  return g;
}

export function mochila(st: Palco, material: THREE.Material) {
  const g = new THREE.Group();
  g.add(caixa(st, [0.3, 0.42, 0.2], [0, 0.22, 0], material, 0.08));
  g.add(caixa(st, [0.22, 0.17, 0.08], [0, 0.15, 0.12], material, 0.04));
  return g;
}
