/** Altura da água em um ponto. O mar vai de 0 (baía lisa) a 1 (ninguém sai). */
export function altura(x: number, z: number, t: number, mar: number) {
  const marola = Math.sin(x * 0.55 + t * 0.9) * 0.05 + Math.sin(z * 0.8 - t * 0.7) * 0.04;
  const onda = Math.sin(x * 0.42 + z * 0.3 + t * 1.5) * 0.46 + Math.sin(z * 0.7 - t * 1.9) * 0.22;

  return marola + onda * mar;
}
