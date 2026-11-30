import Link from "next/link";

export default function NaoAchou() {
  return (
    <main className="faixa pagina-curta">
      <h1>Esta página saiu do porto</h1>
      <p>O endereço não existe ou o passeio não está mais publicado.</p>
      <Link href="/passeios" className="btn principal">
        Ver passeios
      </Link>
    </main>
  );
}
