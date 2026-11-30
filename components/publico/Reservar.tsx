"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Copy, CreditCard, LockKeyhole, MapPin, QrCode, TicketCheck } from "lucide-react";
import { Botao, Campo, Foto, Selo, Skel, Vazio } from "@/components/ui";
import { useAgora, useCais } from "@/lib/loja";
import { DEZ_MINUTOS } from "@/lib/regras/vagas";
import type { Forma, Reserva } from "@/lib/tipos";
import { diaLocal, maiuscula, momento, pessoas, reais, relogio, rotuloDia } from "@/lib/util";

type Erros = Partial<Record<"nome" | "email" | "celular", string>>;

const soDigitos = (s: string) => s.replace(/\D/g, "");
const mascara = (s: string) => {
  const d = soDigitos(s).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

export default function Reservar({ travaId }: { travaId: string }) {
  const { estado, paga, avisa } = useCais();
  const agora = useAgora();
  const [nome, setNome] = useState("Renata Figueira");
  const [email, setEmail] = useState("renata.figueira@correio.example");
  const [celular, setCelular] = useState("(11) 90000-4821");
  const [forma, setForma] = useState<Forma>("pix");
  const [erros, setErros] = useState<Erros>({});
  const [feita, setFeita] = useState<Reserva | null>(null);

  if (!estado || !agora)
    return (
      <main className="faixa pagina">
        <Skel h={40} w="45%" />
        <div className="pagar">
          <Skel h={360} r={20} />
          <Skel h={300} r={20} />
        </div>
      </main>
    );

  const hoje = diaLocal(agora);

  if (feita) {
    const p = estado.passeios.find((x) => x.id === feita.passeioId)!;
    const s = estado.saidas.find((x) => x.id === feita.saidaId)!;
    return (
      <main className="faixa pagina-curta">
        <div className="pronto entra">
          <CheckCircle2 size={46} aria-hidden="true" />
          <h1>Lugar garantido</h1>
          <p>Mostre este código no ponto de encontro. Ele também fica em Minhas viagens.</p>
          <div className="bilhete">
            <div>
              <small>Código</small>
              <b className="codigo">{feita.codigo}</b>
            </div>
            <div>
              <small>{p.nome}</small>
              <b>
                {maiuscula(rotuloDia(s.data, hoje))}, {s.hora} · {pessoas(feita.pessoas)}
              </b>
            </div>
            <div>
              <small>
                <MapPin size={14} aria-hidden="true" /> Encontro
              </small>
              <b>{p.encontro}</b>
            </div>
          </div>
          <p className="miudo">
            <LockKeyhole size={15} aria-hidden="true" /> {reais(feita.total)} ficam retidos até o passeio acontecer.
          </p>
          <Link href="/minhas-viagens" className="btn principal">
            <TicketCheck size={18} aria-hidden="true" /> Ver minhas viagens
          </Link>
        </div>
      </main>
    );
  }

  const s = estado.saidas.find((x) => x.travas.some((t) => t.id === travaId));
  const trava = s?.travas.find((t) => t.id === travaId);
  const p = estado.passeios.find((x) => x.id === s?.passeioId);
  if (!s || !trava || !p || trava.ate <= agora)
    return (
      <main className="faixa pagina-curta">
        <Vazio titulo="O tempo de guarda acabou" texto="As vagas voltaram para a agenda. Elas ainda podem estar livres.">
          <Link href={p ? `/passeios/${p.slug}` : "/passeios"} className="btn principal">
            Escolher de novo
          </Link>
        </Vazio>
      </main>
    );

  const total = p.preco * trava.pessoas;
  const pix = `CAIS-ABERTO-TESTE-${trava.id.toUpperCase()}-${total}`;

  const envia = async () => {
    const e: Erros = {};
    if (nome.trim().split(/\s+/).length < 2) e.nome = "Informe nome e sobrenome.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = "Confira o e-mail.";
    if (soDigitos(celular).length < 10) e.celular = "Informe DDD e número.";
    setErros(e);
    if (Object.keys(e).length) return;
    const r = await paga(travaId, { nome: nome.trim(), email: email.trim(), celular, forma });
    if (r) {
      setFeita(r);
      window.scrollTo({ top: 0 });
    } else avisa("Não foi possível confirmar. Nada foi cobrado.", "erro");
  };

  return (
    <main className="faixa pagina">
      <div className="pagina-topo">
        <h1>Pagamento</h1>
        <p>Suas vagas estão guardadas enquanto você termina.</p>
      </div>
      <div className="pagar">
        <section className="bloco">
          <h2>Quem vai receber os avisos</h2>
          <Campo rotulo="Nome e sobrenome" erro={erros.nome}>
            {(id, d) => <input id={id} aria-describedby={d} aria-invalid={Boolean(erros.nome)} value={nome} onChange={(ev) => setNome(ev.target.value)} autoComplete="name" />}
          </Campo>
          <div className="campos-dois">
            <Campo rotulo="E-mail" erro={erros.email}>
              {(id, d) => <input id={id} type="email" aria-describedby={d} aria-invalid={Boolean(erros.email)} value={email} onChange={(ev) => setEmail(ev.target.value)} autoComplete="email" />}
            </Campo>
            <Campo rotulo="Celular" erro={erros.celular} ajuda="É para este número que vai o aviso se a saída mudar.">
              {(id, d) => <input id={id} inputMode="tel" aria-describedby={d} aria-invalid={Boolean(erros.celular)} value={celular} onChange={(ev) => setCelular(mascara(ev.target.value))} autoComplete="tel" />}
            </Campo>
          </div>

          <h2>Como você quer pagar</h2>
          <div className="formas" role="radiogroup" aria-label="Forma de pagamento">
            <button type="button" role="radio" aria-checked={forma === "pix"} className={`forma ${forma === "pix" ? "ativa" : ""}`} onClick={() => setForma("pix")}>
              <QrCode size={22} aria-hidden="true" />
              <span>
                <b>Pix</b>
                <small>Confirma na hora</small>
              </span>
            </button>
            <button type="button" role="radio" aria-checked={forma === "cartao"} className={`forma ${forma === "cartao" ? "ativa" : ""}`} onClick={() => setForma("cartao")}>
              <CreditCard size={22} aria-hidden="true" />
              <span>
                <b>Cartão salvo</b>
                <small>Final 4242</small>
              </span>
            </button>
          </div>
          {forma === "pix" ? (
            <div className="pix">
              <code>{pix}</code>
              <button
                type="button"
                className="btn contorno pequeno"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(pix);
                    avisa("Código copiado");
                  } catch {
                    avisa("Selecione o código para copiar", "info");
                  }
                }}
              >
                <Copy size={15} aria-hidden="true" /> Copiar
              </button>
            </div>
          ) : null}
          <Botao className="principal grande" aoFazer={envia}>
            Pagar {reais(total)}
          </Botao>
        </section>

        <aside className="bloco resumo">
          <Foto k={p.fotos[0]} w={620} h={360} />
          <b className="resumo-nome">{p.nome}</b>
          <dl>
            <div>
              <dt>Saída</dt>
              <dd>
                {maiuscula(rotuloDia(s.data, hoje))}, {s.hora}
              </dd>
            </div>
            <div>
              <dt>Grupo</dt>
              <dd>{pessoas(trava.pessoas)}</dd>
            </div>
            <div className="resumo-total">
              <dt>Total</dt>
              <dd>{reais(total)}</dd>
            </div>
          </dl>
          <div className="travada-linha">
            <LockKeyhole size={19} aria-hidden="true" />
            <span>
              <b>Vagas guardadas</b>
            </span>
            <output className="cronometro">{relogio(Math.min(DEZ_MINUTOS, trava.ate - agora))}</output>
          </div>
          <Selo tom="info">{momento(s) - agora < 86400000 ? "A confirmação sai antes do embarque" : "Se a saída não acontecer, você escolhe"}</Selo>
        </aside>
      </div>
    </main>
  );
}
