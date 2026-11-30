interface InfoFoto {
  id: string;
  alt: string;
  /** Recorte extra quando o centro não mostra o assunto. */
  x?: string;
}

export const FOTOS = {
  escuna1: { id: "photo-1786204030421-5af6aec0f9df", alt: "Barco de passeio de madeira na baía de Paraty, com a serra ao fundo", x: "&crop=right" },
  escuna2: { id: "photo-1579126808583-8c9dd6c1ca7c", alt: "Barcos de dois mastros parados na baía, com o céu rosado" },
  escuna3: { id: "photo-1754833498893-82e428498730", alt: "Barcos com mastros em água calma, com montanhas ao fundo" },
  porto1: { id: "photo-1783364690920-74c346a5da51", alt: "Vista aérea de uma vila à beira-mar, com píer, barcos e mata" },
  porto2: { id: "photo-1660252473264-049cabe36060", alt: "Barco azul pequeno ancorado em uma baía tranquila" },
  porto3: { id: "photo-1612199528381-b12cbd14d73f", alt: "Barcos pequenos em uma baía cercada de mata" },
  porto4: { id: "photo-1612199528505-51af4aa017c1", alt: "Barcos ancorados ao lado de palmeiras, com uma ilha ao fundo" },
  lancha1: { id: "photo-1574718603215-73ee7bf2c37b", alt: "Vista aérea de uma lancha em água azul e turquesa" },
  lancha2: { id: "photo-1602273598423-eb8857e87867", alt: "Quatro lanchas em água clara ao lado de uma praia pequena" },
  lancha3: { id: "photo-1602273598302-9940b9a73454", alt: "Lanchas em uma enseada verde cercada de pedras e mata" },
  praia1: { id: "photo-1549728556-e82a9bbfac30", alt: "Vista aérea de uma praia longa entre a mata e o mar verde" },
  praia2: { id: "photo-1591018594441-8f50203562ac", alt: "Praia pequena entre plantas e pedras, em Paraty" },
  praia3: { id: "photo-1592574477935-1044a3cf62e0", alt: "Praia de areia dourada com pedras grandes e mata" },
  praia4: { id: "photo-1588172561769-77daba849820", alt: "Mar claro atrás das pedras, com morros de mata ao fundo" },
  praia5: { id: "photo-1638735909683-c88f4ec6f076", alt: "Vista aérea de uma praia longa ao lado da mata, em Paraty" },
  praia6: { id: "photo-1591018600989-1ec40cdd3322", alt: "Praia vazia com árvores e montanhas ao fundo" },
  cachoeira1: { id: "photo-1667049235097-5f82c1fd61c1", alt: "Cachoeira entre pedras escuras e folhas grandes" },
  cachoeira2: { id: "photo-1667049234961-7030b36138b7", alt: "Queda de água larga sobre pedras escuras" },
  cachoeira3: { id: "photo-1648304161170-2cf80ea5a6c3", alt: "Pessoa em uma pedra diante de uma cachoeira e de um poço, em Paraty" },
  cachoeira4: { id: "photo-1667049235837-375a8259224e", alt: "Água descendo pelas pedras até um poço calmo" },
  trilha1: { id: "photo-1785701686548-213c95838c98", alt: "Pessoas caminhando em uma trilha na mata" },
  trilha2: { id: "photo-1583275387629-ec8cf0445709", alt: "Praia vista entre as árvores da encosta" },
  trilha3: { id: "photo-1695729808588-d12d8a816564", alt: "Mirante com vista para a baía e montanhas cobertas de mata" },
  caiaque1: { id: "photo-1591057153717-8ef861f42032", alt: "Proa de caiaque em água calma ao lado do manguezal" },
  caiaque2: { id: "photo-1759496959924-b2d79dcdda18", alt: "Dois caiaques vistos de cima, perto das árvores" },
  mergulho1: { id: "photo-1720648518195-11e2036f478f", alt: "Pessoa mergulhando com nadadeiras azuis" },
  mergulho2: { id: "photo-1759676233508-55c55aa1ff3f", alt: "Mergulho em apneia com nadadeiras longas em água azul" },
  cachaca1: { id: "photo-1671572952469-2eacaf26db55", alt: "Alambiques de cobre em uma sala de azulejos" },
  culinaria1: { id: "photo-1665401015549-712c0dc5ef85", alt: "Peixe inteiro com ervas, limão, tomate e cebola" },
  culinaria2: { id: "photo-1794104498017-c89de680cff8", alt: "Mão cortando limões ao lado de uma bacia com peixe fresco" },
  jipe1: { id: "photo-1787659581769-bc1ed6d630dc", alt: "Veículo aberto em uma estrada de terra na mata", x: "&rect=0,0,6000,3800" },
  aves1: { id: "photo-1509755125965-42f71d3cff7d", alt: "Pássaro azul e amarelo em um galho com frutos" },
  aves2: { id: "photo-1654034692477-e4679fe8441a", alt: "Tucano pousado em uma folha grande" },
  tarde1: { id: "photo-1660076327655-a43e7cadf86d", alt: "Pôr do sol em Paraty, com palmeiras, barcos e a serra", x: "&crop=bottom" },
  tarde2: { id: "photo-1522804500346-54b1cff8cc39", alt: "Dois barcos em água calma, diante do sol baixo" },
  bravo1: { id: "photo-1602713992090-7ee68a091b1b", alt: "Ondas quebrando nas pedras sob um céu cinza" },
  bravo2: { id: "photo-1650894195261-c0d2484bbd87", alt: "Mar agitado e céu escuro em uma praia vazia" },
  centro1: { id: "photo-1607029256096-8d9167b3bee6", alt: "Rua de pedra e casas com portas laranja, em Paraty" },
  centro2: { id: "photo-1606095476820-d8d4a3984e64", alt: "Casas coloniais e pessoas com uma bicicleta, em Paraty" },
  centro3: { id: "photo-1623194449288-1effc7baf29a", alt: "Rua de Paraty ao anoitecer, com lanternas acesas" },
  centro4: { id: "photo-1565903665755-7275a57ebd82", alt: "Igreja branca e amarela de Paraty no fim do dia" },
  centro5: { id: "photo-1670423195187-c126e93a0c1b", alt: "Casas refletidas na água que cobre uma rua de Paraty" },
  rosto1: { id: "photo-1535643302794-19c3804b874b", alt: "Retrato", x: "&crop=faces" },
  rosto2: { id: "photo-1617812191081-2a24e3f30e45", alt: "Retrato", x: "&crop=faces" },
  rosto3: { id: "photo-1788986525591-8da0ad5c7c66", alt: "Retrato", x: "&crop=faces" },
  rosto4: { id: "photo-1652226825940-46ad2a55d132", alt: "Retrato", x: "&crop=faces" },
  rosto5: { id: "photo-1665062173657-3912ae7991e0", alt: "Retrato", x: "&crop=faces" },
  rosto6: { id: "photo-1790757089142-75d231436bfa", alt: "Retrato", x: "&crop=faces" },
  rosto7: { id: "photo-1730575959795-c55aba81e703", alt: "Retrato", x: "&crop=faces" },
  rosto8: { id: "photo-1667996113116-02fe641c5528", alt: "Retrato", x: "&crop=faces" },
  rosto9: { id: "photo-1630939687530-241d630735df", alt: "Retrato", x: "&crop=faces" },
  rosto10: { id: "photo-1611432579699-484f7990b127", alt: "Retrato", x: "&crop=faces" },
  rosto11: { id: "photo-1522529599102-193c0d76b5b6", alt: "Retrato", x: "&crop=faces" },
} as const satisfies Record<string, InfoFoto>;

export type ChaveFoto = keyof typeof FOTOS;

export function urlFoto(k: ChaveFoto, w: number, h: number) {
  const f: InfoFoto = FOTOS[k];
  return `https://images.unsplash.com/${f.id}?auto=format&fit=crop&w=${w}&h=${h}&q=72${f.x ?? ""}`;
}
