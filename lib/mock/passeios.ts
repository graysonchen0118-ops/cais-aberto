import type { ChaveFoto } from "../fotos";
import type { Categoria, Dificuldade, Passeio } from "../tipos";
import { slugDe } from "../util";

const TODOS = [0, 1, 2, 3, 4, 5, 6];
const FIM = [5, 6, 0];

const COLETE = "Coletes e equipamentos de segurança";
const SEGURO = "Seguro do passeio";

interface Base {
  id: string;
  nome: string;
  resumo: string;
  descricao: string;
  cat: Categoria;
  p: string;
  preco: number;
  h: number;
  vagas: number;
  min: number;
  horas: string[];
  dias: number[];
  dif?: Dificuldade;
  encontro: string;
  inclui: string[];
  levar: string[];
  fotos: ChaveFoto[];
  /** Só sai quando o mar deixa. */
  mar?: boolean;
}

const BASES: Base[] = [
  { id: "escuna", nome: "Escuna pelas ilhas da baía", resumo: "Quatro paradas para mergulhar e almoço opcional a bordo.", descricao: "A escuna sai cedo e navega devagar entre ilhas de mata fechada. São quatro paradas de cerca de quarenta minutos, com tempo para nadar, flutuar com macarrão de piscina ou só ficar na sombra do convés. O almoço é feito a bordo e pago à parte.", cat: "mar", p: "p1", preco: 90, h: 5, vagas: 24, min: 8, horas: ["09:00"], dias: TODOS, encontro: "Cais de turismo, portão 2", inclui: ["Quatro paradas para banho", COLETE, "Água a bordo", SEGURO], levar: ["Toalha e roupa de banho", "Protetor solar", "Dinheiro para o almoço a bordo"], fotos: ["escuna1", "porto1", "praia2"], mar: true },
  { id: "tarde", nome: "Escuna do fim de tarde", resumo: "Duas paradas e o sol baixando atrás da serra.", descricao: "Um passeio mais curto para quem chegou hoje. A escuna faz duas paradas, desliga o motor numa enseada e espera o sol baixar atrás da serra. A volta é feita com as luzes da cidade acesas.", cat: "mar", p: "p1", preco: 75, h: 3, vagas: 24, min: 8, horas: ["16:00"], dias: [4, 5, 6, 0], encontro: "Cais de turismo, portão 2", inclui: ["Duas paradas para banho", COLETE, SEGURO], levar: ["Casaco leve para a volta", "Roupa de banho"], fotos: ["tarde2", "escuna2", "tarde1"], mar: true },
  { id: "lancha", nome: "Lancha para praias escondidas", resumo: "Grupo pequeno e três praias que a escuna não alcança.", descricao: "Com grupo de até dez pessoas, a lancha entra em enseadas rasas, onde os barcos maiores não chegam. O roteiro é combinado na saída, de acordo com o vento, e quem conduz conhece cada pedra do fundo.", cat: "mar", p: "p6", preco: 220, h: 6, vagas: 10, min: 4, horas: ["08:30"], dias: TODOS, encontro: "Marina, píer flutuante", inclui: ["Três praias", "Gelo e água", COLETE, SEGURO], levar: ["Lanche", "Protetor solar", "Saco para o celular"], fotos: ["lancha3", "lancha1", "praia1"], mar: true },
  { id: "apneia", nome: "Primeira apneia com instrutora", resumo: "Respirar, relaxar e descer alguns metros sem cilindro.", descricao: "Antes de entrar na água, a instrutora ensina a respirar e a relaxar. Depois vem o treino no raso, e só então as descidas curtas, uma pessoa de cada vez. Não é preciso saber mergulhar, só preencher a ficha de saúde.", cat: "mar", p: "p7", preco: 340, h: 5, vagas: 8, min: 2, horas: ["08:00"], dias: [2, 4, 6, 0], dif: "moderada", encontro: "Base de mergulho, rua do cais", inclui: ["Máscara e nadadeiras longas", "Treino no raso", "Lanche a bordo", SEGURO], levar: ["Roupa de banho", "Toalha", "Ficha de saúde preenchida"], fotos: ["mergulho2", "mergulho1", "lancha2"], mar: true },
  { id: "flutuacao", nome: "Flutuação na enseada rasa", resumo: "Máscara, snorkel e água na altura do peito.", descricao: "Um passeio leve para quem quer ver peixes sem descer com cilindro. A enseada é rasa e protegida do vento, boa para famílias com adolescentes e para quem está começando.", cat: "mar", p: "p7", preco: 130, h: 3, vagas: 12, min: 4, horas: ["09:30", "14:00"], dias: [3, 5, 6, 0], encontro: "Base de mergulho, rua do cais", inclui: ["Máscara, snorkel e nadadeiras", COLETE, SEGURO], levar: ["Roupa de banho", "Protetor solar"], fotos: ["mergulho1", "lancha2", "praia4"], mar: true },
  { id: "caiaque", nome: "Caiaque no manguezal", resumo: "Água parada, garças e raízes altas.", descricao: "A saída acompanha a maré alta, quando o canal entre as raízes fica navegável. O ritmo é lento, com paradas para ver garças e caranguejos. Há caiaques duplos para quem prefere remar com companhia.", cat: "mar", p: "p2", preco: 110, h: 2.5, vagas: 12, min: 2, horas: ["07:30", "15:30"], dias: [1, 3, 5, 6, 0], encontro: "Rampa de barcos da beira-rio", inclui: ["Caiaque e remo", "Saco estanque", COLETE, SEGURO], levar: ["Roupa que possa molhar", "Repelente"], fotos: ["caiaque1", "caiaque2", "aves1"], mar: true },
  { id: "pescaria", nome: "Pescaria com mestre caiçara", resumo: "Barco pequeno, linha de mão e peixe para levar.", descricao: "Um passeio sem pressa, com linha de mão e iscas preparadas na hora. O mestre mostra os pontos que aprendeu com o avô e devolve ao mar os peixes pequenos. O que for pescado pode ir para a sua panela.", cat: "mar", p: "p1", preco: 160, h: 4, vagas: 6, min: 2, horas: ["05:30"], dias: [1, 3, 6], encontro: "Cais dos pescadores", inclui: ["Linha, anzol e isca", "Café a bordo", COLETE, SEGURO], levar: ["Chapéu", "Casaco leve"], fotos: ["porto2", "porto3", "tarde1"], mar: true },
  { id: "jipe", nome: "Circuito das cachoeiras de jipe", resumo: "Três quedas, estrada de terra e parada no alambique.", descricao: "O jipe sobe a serra pela estrada antiga e para em três cachoeiras, todas com acesso curto. Na volta, há uma visita rápida a um alambique, onde a degustação é só para maiores de idade.", cat: "cachoeira", p: "p8", preco: 135, h: 5, vagas: 14, min: 6, horas: ["10:00"], dias: TODOS, encontro: "Praça em frente à rodoviária", inclui: ["Transporte em jipe", "Três cachoeiras", "Visita ao alambique", SEGURO], levar: ["Tênis que possa molhar", "Toalha", "Repelente"], fotos: ["cachoeira1", "jipe1", "cachaca1"] },
  { id: "poco", nome: "Poço verde e banho de rio", resumo: "Caminhada curta até um poço calmo na mata.", descricao: "São vinte e cinco minutos de caminhada por uma trilha sombreada até um poço de água verde. É a opção mais tranquila para crianças a partir de seis anos, sempre com colete.", cat: "cachoeira", p: "p3", preco: 80, h: 3, vagas: 12, min: 4, horas: ["09:00", "13:30"], dias: [2, 4, 6, 0], encontro: "Base Trilhas da Serra", inclui: ["Condutor", "Coletes para crianças", "Fruta da época", SEGURO], levar: ["Tênis", "Toalha", "Repelente"], fotos: ["cachoeira4", "cachoeira3", "trilha1"] },
  { id: "roca", nome: "Cachoeira grande com almoço na roça", resumo: "Uma queda alta e comida de fogão a lenha.", descricao: "O grupo passa a manhã na cachoeira e segue para o sítio de uma família parceira, onde o almoço sai do fogão a lenha. O cardápio muda com a horta, e sempre há opção sem carne.", cat: "cachoeira", p: "p8", preco: 175, h: 6, vagas: 14, min: 6, horas: ["09:30"], dias: FIM, encontro: "Praça em frente à rodoviária", inclui: ["Transporte em jipe", "Almoço completo", SEGURO], levar: ["Roupa de banho", "Tênis que possa molhar"], fotos: ["cachoeira2", "jipe1", "cachoeira3"] },
  { id: "trilha", nome: "Trilha até a praia deserta", resumo: "Uma hora e meia de mata para chegar à areia vazia.", descricao: "A trilha corta a mata e termina numa praia sem estrada. O grupo fica duas horas na areia e volta pelo mesmo caminho. Há trechos com subida e raízes, por isso o tênis fechado é obrigatório.", cat: "trilha", p: "p3", preco: 115, h: 6, vagas: 12, min: 4, horas: ["08:00"], dias: [3, 5, 6, 0], dif: "moderada", encontro: "Base Trilhas da Serra", inclui: ["Condutor", "Bastões de caminhada", "Lanche de trilha", SEGURO], levar: ["Tênis fechado", "Dois litros de água", "Roupa de banho"], fotos: ["trilha2", "praia5", "trilha1"] },
  { id: "mirante", nome: "Mirante ao nascer do sol", resumo: "Saída ainda no escuro e café com vista para a baía.", descricao: "A subida começa com lanternas e chega ao mirante antes de o sol aparecer. Lá em cima, o grupo toma café com vista para a baía. São quarenta minutos de subida firme.", cat: "trilha", p: "p3", preco: 105, h: 3, vagas: 10, min: 4, horas: ["04:45"], dias: [6, 0], dif: "intensa", encontro: "Base Trilhas da Serra", inclui: ["Lanterna de cabeça", "Café da manhã", "Condutor", SEGURO], levar: ["Tênis fechado", "Casaco"], fotos: ["trilha3", "tarde2", "trilha1"] },
  { id: "aves", nome: "Observação de aves na mata", resumo: "Binóculos, silêncio e a lista do que apareceu.", descricao: "Uma caminhada lenta nas primeiras horas do dia, com binóculos para todo o grupo. No fim, cada pessoa recebe no celular a lista das aves vistas e ouvidas no passeio.", cat: "trilha", p: "p3", preco: 140, h: 3.5, vagas: 8, min: 2, horas: ["05:45"], dias: [1, 4, 6], encontro: "Portaria do sítio das palmeiras", inclui: ["Binóculos", "Guia de aves", "Café", SEGURO], levar: ["Roupa discreta", "Repelente"], fotos: ["aves2", "aves1", "trilha1"] },
  { id: "centro", nome: "Centro histórico com historiadora", resumo: "Ruas de pedra, portas coloridas e marés que entram na rua.", descricao: "Uma caminhada por ruas de pedra, com histórias sobre ouro, café, igrejas e festas populares. Em dias de maré alta, o roteiro mostra como a água entra em algumas ruas e depois volta para a baía.", cat: "cultura", p: "p4", preco: 70, h: 2.5, vagas: 18, min: 4, horas: ["10:00", "17:00"], dias: TODOS, encontro: "Em frente à igreja da praça principal", inclui: ["Guia historiadora", "Fone para ouvir a guia", SEGURO], levar: ["Sapato firme, sem salto", "Água"], fotos: ["centro1", "centro4", "centro5"] },
  { id: "noite", nome: "Histórias da cidade à noite", resumo: "Lanternas, causos e ruas quase vazias.", descricao: "Quando as lojas fecham, a guia acende a lanterna e conta os causos que não cabem no passeio de dia. O trajeto é curto, quase todo plano, e termina com chocolate quente.", cat: "cultura", p: "p4", preco: 65, h: 1.5, vagas: 16, min: 6, horas: ["20:00"], dias: [4, 5, 6], encontro: "Em frente à igreja da praça principal", inclui: ["Guia", "Lanternas", "Chocolate quente", SEGURO], levar: ["Sapato firme"], fotos: ["centro3", "centro4", "centro2"] },
  { id: "fotografia", nome: "Fotografia nas ruas de pedra", resumo: "Luz da manhã e dicas para qualquer celular.", descricao: "Um passeio para fotografar portas, reflexos e barcos com a luz baixa da manhã. Funciona com qualquer celular. No fim, o grupo escolhe três fotos para comentar com a guia.", cat: "cultura", p: "p4", preco: 85, h: 2, vagas: 8, min: 3, horas: ["06:30"], dias: [3, 6, 0], encontro: "Em frente à igreja da praça principal", inclui: ["Guia fotógrafa", "Edição no celular", SEGURO], levar: ["Celular ou câmera carregada", "Sapato firme"], fotos: ["centro5", "centro2", "porto4"] },
  { id: "porto", nome: "Porto, barcos e pescadores", resumo: "Como a cidade vive do mar, contado por quem pesca.", descricao: "A visita começa no desembarque dos peixes e segue pelo estaleiro onde as canoas são consertadas. Um pescador conta como lê o vento e por que, em alguns dias, ninguém sai.", cat: "cultura", p: "p1", preco: 60, h: 2, vagas: 14, min: 4, horas: ["07:00"], dias: [1, 3, 5], encontro: "Cais dos pescadores", inclui: ["Conversa com pescador", "Café com bolinho de peixe", SEGURO], levar: ["Sapato que possa molhar"], fotos: ["porto3", "porto2", "escuna3"] },
  { id: "cozinha", nome: "Aula de cozinha caiçara", resumo: "Do mercado de peixe à mesa, em uma manhã.", descricao: "O grupo escolhe o peixe com a cozinheira, prepara o prato na cozinha aberta do rancho e almoça junto. Quem tem restrição alimentar avisa na reserva e recebe uma receita adaptada.", cat: "sabores", p: "p5", preco: 210, h: 4, vagas: 10, min: 4, horas: ["09:00"], dias: [2, 4, 6], encontro: "Portão azul do mercado de peixe", inclui: ["Ingredientes", "Almoço completo", "Receitas no celular", SEGURO], levar: ["Só a fome"], fotos: ["culinaria2", "culinaria1", "porto2"] },
  { id: "alambique", nome: "Alambique e engenho antigo", resumo: "Cana, cobre e degustação para maiores de idade.", descricao: "A visita acompanha a cana da moenda ao alambique de cobre, com explicação sobre envelhecimento. A degustação é só para maiores de idade, e o transporte de ida e volta está incluído.", cat: "sabores", p: "p8", preco: 110, h: 3, vagas: 14, min: 6, horas: ["14:30"], dias: [3, 5, 6, 0], encontro: "Praça em frente à rodoviária", inclui: ["Transporte", "Visita guiada", "Degustação para maiores de 18", SEGURO], levar: ["Documento com foto"], fotos: ["cachaca1", "jipe1", "cachoeira1"] },
  { id: "jantar", nome: "Jantar no rancho com música", resumo: "Mesa comprida, peixe na brasa e viola.", descricao: "Uma única mesa comprida, com pratos servidos no centro e viola ao vivo. O cardápio tem peixe na brasa, farofa de banana e uma opção vegetariana. As bebidas são pagas à parte.", cat: "sabores", p: "p5", preco: 165, h: 3, vagas: 20, min: 8, horas: ["19:30"], dias: [5, 6], encontro: "Rancho da beira-rio", inclui: ["Jantar completo", "Música ao vivo", SEGURO], levar: ["Repelente"], fotos: ["culinaria1", "tarde1", "centro3"] },
  { id: "piquenique", nome: "Piquenique na praia de barco", resumo: "Barco pequeno, sombra montada e cesta pronta.", descricao: "O barco leva o grupo até uma praia tranquila, onde a sombra e a mesa já estão montadas. A cesta tem frutas, pães, pastas e suco gelado. O lixo volta inteiro no barco.", cat: "sabores", p: "p6", preco: 240, h: 4, vagas: 8, min: 2, horas: ["10:30"], dias: [4, 6, 0], encontro: "Marina, píer flutuante", inclui: ["Barco de ida e volta", "Cesta completa", "Sombra e cadeiras", SEGURO], levar: ["Roupa de banho", "Protetor solar"], fotos: ["praia6", "praia3", "lancha2"], mar: true },
  { id: "enseada", nome: "Manhã na enseada verde", resumo: "Água clara, sombra de mata e volta antes do almoço.", descricao: "A lancha segue direto para uma enseada protegida do vento e chega antes dos barcos maiores. São três horas para nadar, ficar na areia ou descansar na sombra, com volta antes do almoço.", cat: "mar", p: "p6", preco: 150, h: 4, vagas: 10, min: 4, horas: ["08:00"], dias: [1, 3, 5, 6, 0], encontro: "Marina, píer flutuante", inclui: ["Transporte de lancha", "Água e frutas", COLETE, SEGURO], levar: ["Roupa de banho", "Protetor solar"], fotos: ["lancha2", "lancha3", "praia4"], mar: true },
  { id: "familia", nome: "Volta curta de barco em família", resumo: "Uma hora e meia de baía, para quem viaja com criança.", descricao: "O barco passa perto da costa e faz uma parada rápida para banho. O ritmo é tranquilo, e há coletes de todos os tamanhos. É uma boa escolha para o primeiro passeio de barco de uma criança.", cat: "mar", p: "p1", preco: 55, h: 1.5, vagas: 16, min: 6, horas: ["10:30", "14:30"], dias: TODOS, encontro: "Cais de turismo, portão 1", inclui: ["Uma parada para banho", "Coletes de todos os tamanhos", SEGURO], levar: ["Chapéu", "Água"], fotos: ["porto4", "porto3", "praia3"], mar: true },
  { id: "praia-longa", nome: "Dia inteiro na praia longa", resumo: "O barco leva cedo e busca no fim da tarde.", descricao: "Um barco leva o grupo a uma praia longa cercada de mata e volta no fim da tarde. Quem quiser pode caminhar até as pedras, e o restante do dia é livre.", cat: "mar", p: "p6", preco: 135, h: 7, vagas: 14, min: 6, horas: ["09:15"], dias: [2, 4, 6, 0], encontro: "Marina, píer flutuante", inclui: ["Transporte de ida e volta", "Cadeiras e sombra", COLETE, SEGURO], levar: ["Lanche", "Dois litros de água", "Protetor solar"], fotos: ["praia1", "praia3", "lancha1"], mar: true },
];

export const PASSEIOS: Passeio[] = BASES.map((b) => ({
  id: b.id,
  slug: slugDe(b.nome),
  nome: b.nome,
  resumo: b.resumo,
  descricao: b.descricao,
  categoria: b.cat,
  parceiroId: b.p,
  preco: b.preco,
  duracao: b.h,
  vagas: b.vagas,
  minimo: b.min,
  horarios: b.horas,
  dias: b.dias,
  dificuldade: b.dif ?? "leve",
  encontro: b.encontro,
  inclui: b.inclui,
  levar: b.levar,
  fotos: b.fotos,
  dependeDoMar: Boolean(b.mar),
  ativo: true,
}));
