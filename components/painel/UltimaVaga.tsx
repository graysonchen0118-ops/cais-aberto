"use client";

import { useRef, useState } from "react";
import { CheckCircle2, CircleX, RotateCcw, Users, Zap } from "lucide-react";
import { Colete } from "@/components/three";
import { Foto, Selo } from "@/components/ui";
import { segurar } from "@/lib/regras/vagas";
import type { Saida, Trava } from "@/lib/tipos";
import { espera, semente } from "@/lib/util";
import type { ChaveFoto } from "@/lib/fotos";

type Lado = "esquerda" | "direita";

const GENTE: Record<Lado, { nome: string; foto: ChaveFoto; aparelho: string }> = {
  esquerda: { nome: "Ana", foto: "rosto10", aparelho: "Pousada, pelo celular" },
  direita: { nome: "Bruno", foto: "rosto11", aparelho: "Praia, pelo celular" },
};

const TOTAL = 10;
const VENDIDAS = 9;
const nova = (): Saida => ({ id: "teste", passeioId: "lancha", data: "2026-12-12", hora: "08:30", vagas: TOTAL, status: "prevista", travas: [] });

/** Um pedido só enxerga a agenda depois que o anterior terminou de escrever. */
function tenta(saida: Saida, lado: Lado, agora: number): { saida: Saida; trava: Trava | null } {
  const livres = saida.vagas - VENDIDAS - saida.travas.length;
  const trava = segurar(saida, livres, { id: lado, cliente: GENTE[lado].nome, pessoas: 1 }, agora);
  return { saida: trava ? { ...saida, travas: [...saida.travas, trava] } : saida, trava };
}

interface Rodada {
  dono: Lado | null;
  perdeu: Lado | null;
  diferenca: number;
}

export default function UltimaVaga() {
  const agenda = useRef<Saida>(nova());
  const [rodada, setRodada] = useState<Rodada>({ dono: null, perdeu: null, diferenca: 0 });
  const [ocupado, setOcupado] = useState(false);
  const [lote, setLote] = useState<{ total: number; certas: number; dobradas: number; ana: number } | null>(null);
  const conta = useRef(0);

  const pede = async (ordem: Lado[], diferenca: number) => {
    setOcupado(true);
    await espera(650);
    let r: Rodada = { ...rodada, diferenca };
    for (const lado of ordem) {
      const x = tenta(agenda.current, lado, Date.now());
      agenda.current = x.saida;
      r = x.trava ? { ...r, dono: lado } : { ...r, perdeu: lado };
    }
    setRodada(r);
    setOcupado(false);
  };

  const recomeca = () => {
    agenda.current = nova();
    setRodada({ dono: null, perdeu: null, diferenca: 0 });
  };

  const juntos = () => {
    const sorte = semente(77 + conta.current++);
    const ordem: Lado[] = sorte() < 0.5 ? ["esquerda", "direita"] : ["direita", "esquerda"];
    void pede(ordem, 2 + Math.floor(sorte() * 9));
  };

  const cem = async () => {
    setOcupado(true);
    setLote({ total: 0, certas: 0, dobradas: 0, ana: 0 });
    const sorte = semente(2026 + conta.current++);
    let certas = 0;
    let dobradas = 0;
    let ana = 0;
    for (let n = 1; n <= 100; n++) {
      let s = nova();
      const ordem: Lado[] = sorte() < 0.5 ? ["esquerda", "direita"] : ["direita", "esquerda"];
      for (const lado of ordem) s = tenta(s, lado, Date.now()).saida;
      if (s.travas.length === 1) certas++;
      if (s.travas.length > 1) dobradas++;
      if (s.travas[0]?.id === "esquerda") ana++;
      if (n % 5 === 0) {
        setLote({ total: n, certas, dobradas, ana });
        await espera(60);
      }
    }
    setOcupado(false);
  };

  const celular = (lado: Lado) => {
    const g = GENTE[lado];
    const ganhou = rodada.dono === lado;
    const perdeu = rodada.perdeu === lado;
    return (
      <div className={`celular ${ganhou ? "ganhou" : perdeu ? "perdeu" : ""}`} id={`celular-${lado}`}>
        <div className="celular-quem">
          <Foto k={g.foto} w={96} h={96} className="retrato mini" alt={`Retrato de ${g.nome}`} />
          <span>
            <b>{g.nome}</b>
            <small>{g.aparelho}</small>
          </span>
        </div>
        <div className="celular-tela">
          <b>Lancha para praias escondidas</b>
          <small>
            <Users size={14} aria-hidden="true" /> {VENDIDAS} de {TOTAL} vagas vendidas
          </small>
          {ganhou ? (
            <div className="resultado ok entra">
              <CheckCircle2 size={26} aria-hidden="true" />
              <b>A vaga é sua</b>
              <p>Guardada por dez minutos.</p>
            </div>
          ) : perdeu ? (
            <div className="resultado nao entra">
              <CircleX size={26} aria-hidden="true" />
              <b>Alguém reservou antes</b>
              <p>Nada foi cobrado. Há vagas no domingo, às 08:30.</p>
            </div>
          ) : (
            <div className="resultado">
              <Selo tom="alerta">Última vaga</Selo>
              <button type="button" className="btn principal" disabled={ocupado} onClick={() => void pede([lado], 0)}>
                Guardar 1 vaga
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="ultima">
      <div className="bloco ultima-intro">
        <div>
          <h2>Uma vaga, duas pessoas</h2>
          <p>Toque nos dois celulares ou envie os pedidos quase juntos. A mesma regra que guarda as vagas no site decide aqui.</p>
        </div>
        <div className="acoes">
          <button type="button" id="juntos" className="btn principal" disabled={ocupado || Boolean(rodada.dono)} onClick={juntos}>
            <Zap size={18} aria-hidden="true" /> Enviar quase juntos
          </button>
          <button type="button" id="recomecar" className="btn contorno" disabled={ocupado} onClick={recomeca}>
            <RotateCcw size={17} aria-hidden="true" /> Recomeçar
          </button>
        </div>
      </div>

      <div className="disputa">
        {celular("esquerda")}
        <div className="disputa-meio">
          <Colete dono={rodada.dono} />
          <p className="disputa-placar" aria-live="polite">
            {rodada.dono && rodada.perdeu ? (
              <>
                <b>{GENTE[rodada.dono].nome} ficou com a vaga.</b>
                {rodada.diferenca ? ` O pedido chegou ${rodada.diferenca} ms antes.` : " O segundo pedido foi recusado."}
              </>
            ) : rodada.dono ? (
              <b>{GENTE[rodada.dono].nome} chegou primeiro. Tente agora no outro celular.</b>
            ) : (
              "O colete no meio é a última vaga do barco."
            )}
          </p>
        </div>
        {celular("direita")}
      </div>

      <div className="bloco lote">
        <div>
          <h2>Repetir muitas vezes</h2>
          <p>Cada disputa recomeça com uma vaga e dois pedidos, em ordem sorteada.</p>
        </div>
        <button type="button" id="cem" className="btn contorno" disabled={ocupado} onClick={() => void cem()}>
          Rodar 100 disputas
        </button>
        {lote ? (
          <div className="lote-numeros" id="lote">
            <span>
              <b>{lote.total}</b> disputas
            </span>
            <span className="bom">
              <b>{lote.certas}</b> com um só dono
            </span>
            <span className={lote.dobradas ? "ruim" : "bom"}>
              <b>{lote.dobradas}</b> vendidas em dobro
            </span>
            <span>
              <b>{lote.ana}</b> com Ana, <b>{lote.total - lote.ana}</b> com Bruno
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
