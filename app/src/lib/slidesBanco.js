// Conteúdo pronto (Robótica e Inteligência Artificial) que o gerador de slides usa quando o professor
// informa só o assunto. Cada item vira um slide de conteúdo; `pergunta` alimenta o slide de atividade.
// chaves: palavras (sem acento, minúsculas) que ligam um assunto digitado a este item.

export const ITENS = [
  {
    id: "ia-o-que-e", tema: "ia", titulo: "O que é Inteligência Artificial?",
    chaves: /intelig\w* artificial|\bia\b|o que e (a )?ia/,
    pontos: [
      "Área da computação que cria sistemas capazes de realizar tarefas que parecem exigir inteligência humana",
      "Exemplos: reconhecer imagens, entender a fala, traduzir textos e recomendar vídeos",
      "A IA não pensa como uma pessoa: ela encontra padrões em grandes quantidades de dados",
      "O termo surgiu em 1956, em uma conferência nos Estados Unidos",
    ],
    destaque: "A IA é construída por pessoas, com dados e regras escolhidos por pessoas.",
    pergunta: "Cite dois exemplos de Inteligência Artificial que você usa no dia a dia.",
  },
  {
    id: "ia-dados", tema: "ia", titulo: "Dados e algoritmos",
    chaves: /\bdados\b|algoritm/,
    pontos: [
      "Algoritmo é uma sequência de passos para resolver um problema",
      "Dados são as informações que o sistema usa para aprender e decidir",
      "Quanto melhores os dados, melhores os resultados",
      "Dados incompletos ou errados levam a respostas erradas",
    ],
    pergunta: "Por que a qualidade dos dados é importante para uma IA?",
  },
  {
    id: "ia-aprendizado", tema: "ia", titulo: "Aprendizado de máquina",
    chaves: /aprendizado de maquina|machine learning|aprendizagem de maquina|treinamento/,
    pontos: [
      "O computador aprende a partir de exemplos, sem receber todas as regras prontas",
      "Treinamento: o sistema recebe muitos exemplos e ajusta o seu funcionamento",
      "Depois de treinado, faz previsões com dados que nunca viu",
      "Tipos: supervisionado (com respostas), não supervisionado (sem respostas) e por reforço (com recompensas)",
    ],
    pergunta: "Explique com suas palavras o que significa “treinar” uma IA.",
  },
  {
    id: "ia-redes", tema: "ia", titulo: "Redes neurais artificiais",
    chaves: /rede(s)? neura|deep learning|aprendizado profundo|neuronio/,
    pontos: [
      "Inspiradas, de forma simplificada, nos neurônios do cérebro",
      "Organizadas em camadas: entrada, camadas ocultas e saída",
      "Cada conexão tem um peso, que é ajustado durante o treinamento",
      "O aprendizado profundo (deep learning) usa muitas camadas",
    ],
    pergunta: "Quais são as três partes principais de uma rede neural?",
  },
  {
    id: "ia-visao", tema: "ia", titulo: "Visão computacional",
    chaves: /visao computacional|reconhecimento (de imagem|facial)|processamento de imagem/,
    pontos: [
      "Permite que máquinas interpretem imagens e vídeos",
      "A imagem vira números (pixels) que o sistema analisa",
      "Usos: reconhecimento facial, leitura de placas, diagnóstico por imagem e carros autônomos",
      "Na robótica, ajuda o robô a encontrar objetos e desviar de obstáculos",
    ],
    pergunta: "Como uma imagem é “vista” por um computador?",
  },
  {
    id: "ia-generativa", tema: "ia", titulo: "IA generativa",
    chaves: /generativ|chatgpt|prompt|modelo de linguagem/,
    pontos: [
      "Cria conteúdo novo: textos, imagens, áudio e código",
      "Aprende padrões em enormes volumes de dados e responde a um comando (prompt)",
      "Pode errar ou inventar informações: sempre confira as fontes",
      "Um bom prompt é claro, específico e traz contexto",
    ],
    destaque: "Use a IA como apoio para pensar, não para pensar por você.",
    pergunta: "Escreva um prompt claro e específico para pedir um resumo de uma aula.",
  },
  {
    id: "ia-dia-a-dia", tema: "ia", titulo: "IA no dia a dia",
    chaves: /dia a dia|aplicac|exemplos de ia/,
    pontos: [
      "Assistentes de voz, tradutores e corretores de texto",
      "Recomendações de vídeos, músicas e compras",
      "Filtros de spam e detecção de fraudes em bancos",
      "Saúde, agricultura, educação e transporte",
    ],
    pergunta: "Em qual área a IA pode ajudar mais a sua cidade? Justifique.",
  },
  {
    id: "ia-etica", tema: "ia", titulo: "Ética e uso responsável da IA",
    chaves: /etica|vies|responsab|lgpd|privacidade/,
    pontos: [
      "Vieses: dados com preconceitos geram decisões injustas",
      "Privacidade: dados pessoais precisam ser protegidos (LGPD)",
      "Transparência: é preciso saber quando e como a IA foi usada",
      "Responsabilidade: quem decide e responde pelo resultado é a pessoa",
    ],
    destaque: "Uma decisão tomada com ajuda da IA continua sendo responsabilidade de uma pessoa.",
    pergunta: "O que é viés em uma IA? Dê um exemplo.",
  },
  {
    id: "ia-profissoes", tema: "ia", titulo: "IA e o futuro das profissões",
    chaves: /profiss|futuro|mercado de trabalho|carreira/,
    pontos: [
      "Tarefas repetitivas tendem a ser automatizadas",
      "Surgem novas funções: cientista de dados, especialista em ética e engenheiro de prompts",
      "Habilidades valorizadas: pensamento crítico, criatividade e trabalho em equipe",
      "Aprender a usar a IA como ferramenta é uma vantagem",
    ],
    pergunta: "Que profissão você quer seguir? Como a IA pode ajudar nela?",
  },
  {
    id: "rob-o-que-e", tema: "robotica", titulo: "O que é um robô?",
    chaves: /robotica|\brobos?\b|o que e (um )?robo/,
    pontos: [
      "Máquina programável que percebe o ambiente, processa informações e age",
      "Três ações básicas: sentir, pensar e agir",
      "Pode ser autônomo ou controlado por uma pessoa",
      "Exemplos: braços industriais, aspiradores, drones e robôs de exploração",
    ],
    destaque: "Todo robô faz três coisas: sente, pensa e age.",
    pergunta: "Quais são as três ações básicas de um robô?",
  },
  {
    id: "rob-tipos", tema: "robotica", titulo: "Tipos de robôs",
    chaves: /tipos de robo|robos industriais|humanoide|drone/,
    pontos: [
      "Industriais: braços que soldam, pintam e montam peças",
      "Móveis: andam sobre rodas, esteiras ou patas",
      "Humanoides: têm forma parecida com a do corpo humano",
      "Drones: robôs aéreos usados em fotografia, agricultura e resgate",
      "De serviço: limpam, entregam e ajudam no cuidado de pessoas",
    ],
    pergunta: "Escolha um tipo de robô e diga onde ele é usado.",
  },
  {
    id: "rob-partes", tema: "robotica", titulo: "Partes de um robô",
    chaves: /partes de um robo|componentes|estrutura|anatomia/,
    pontos: [
      "Estrutura: o corpo que sustenta as peças",
      "Sensores: captam informações do ambiente",
      "Controlador: o “cérebro” que executa o programa",
      "Atuadores: motores e servos que geram movimento",
      "Fonte de energia: pilhas ou baterias",
    ],
    pergunta: "Qual é a função do controlador em um robô?",
  },
  {
    id: "rob-eletricidade", tema: "robotica", titulo: "Eletricidade básica",
    chaves: /eletricidade|circuito|tensao|corrente|resist|ohm|\bled\b/,
    pontos: [
      "Tensão (volts) é o “empurrão” que move a corrente elétrica",
      "Corrente (ampères) é a quantidade de carga que passa pelo circuito",
      "Resistência (ohms) dificulta a passagem da corrente",
      "Lei de Ohm: V = R × I",
      "O resistor protege o LED de receber corrente demais",
    ],
    pergunta: "Um circuito tem 6 V e resistência de 2 Ω. Qual é a corrente?",
  },
  {
    id: "rob-sensores", tema: "robotica", titulo: "Sensores",
    chaves: /sensor|ultrassonic|infravermelho|\bldr\b/,
    pontos: [
      "Ultrassônico: mede a distância pelo eco de ondas sonoras",
      "Infravermelho: detecta obstáculos e linhas no chão",
      "Luz (LDR): mede a luminosidade do ambiente",
      "Temperatura e umidade: acompanham o clima do lugar",
      "Toque: avisa quando o robô encosta em um objeto",
    ],
    pergunta: "Qual sensor ajudaria um robô a manter distância de uma parede?",
  },
  {
    id: "rob-atuadores", tema: "robotica", titulo: "Atuadores e motores",
    chaves: /atuador|motor|servo|movimento/,
    pontos: [
      "Motor DC: gira continuamente e move as rodas",
      "Servomotor: gira até um ângulo definido; usado em braços e garras",
      "Motor de passo: gira em passos precisos",
      "Motores precisam de um driver, pois o controlador não fornece corrente suficiente",
    ],
    pergunta: "Qual motor é mais indicado para uma garra que precisa parar em um ângulo certo?",
  },
  {
    id: "rob-controlador", tema: "robotica", titulo: "Microcontrolador e Arduino",
    chaves: /arduino|microcontrolador|esp32|placa/,
    pontos: [
      "Microcontrolador: pequeno computador em um único chip",
      "Arduino: plataforma aberta e fácil de programar",
      "Entradas recebem dados dos sensores; saídas acionam LEDs e motores",
      "O programa tem duas partes: setup() roda uma vez e loop() se repete sem parar",
    ],
    pergunta: "Qual é a diferença entre setup() e loop()?",
  },
  {
    id: "rob-programacao", tema: "robotica", titulo: "Lógica de programação",
    chaves: /programac|logica|codigo|blocos|condicao|repeticao/,
    pontos: [
      "Sequência: as instruções são executadas em ordem",
      "Condição: se... então... senão...",
      "Repetição: um bloco de instruções que se repete",
      "Variáveis guardam valores que podem mudar",
      "Exemplo: se a distância for menor que 10 cm, o robô para e vira",
    ],
    pergunta: "Escreva em palavras uma regra “se... então...” para um robô desviar de obstáculos.",
  },
  {
    id: "rob-seguranca", tema: "robotica", titulo: "Segurança e boas práticas",
    chaves: /seguranca|boas praticas|cuidados/,
    pontos: [
      "Desligue a energia antes de mexer nas ligações",
      "Confira a polaridade (positivo e negativo) antes de ligar",
      "Organize os fios e guarde as peças pequenas",
      "Teste o robô em pequenos passos, longe da borda da mesa",
    ],
    pergunta: "Por que se deve desligar a energia antes de alterar um circuito?",
  },
  {
    id: "ia-rob", tema: "ia-robotica", titulo: "Inteligência Artificial na robótica",
    chaves: /ia.*robo|robo.*ia|robotica.*intelig|intelig.*robotica|autonom/,
    pontos: [
      "Robôs com IA melhoram o desempenho com a experiência",
      "A visão computacional ajuda a reconhecer objetos e pessoas",
      "Navegação autônoma: mapear o ambiente e escolher o melhor caminho",
      "Exemplos: robôs de armazém, carros autônomos e robôs de limpeza",
    ],
    pergunta: "Cite uma tarefa em que um robô se beneficia da IA.",
  },
];

const porId = Object.fromEntries(ITENS.map((i) => [i.id, i]));
const ids = (...l) => l.map((x) => porId[x]);

export const DECKS = {
  ia: {
    chaves: /intelig\w* artificial|\bia\b/,
    itens: ids("ia-o-que-e", "ia-dados", "ia-aprendizado", "ia-redes", "ia-visao", "ia-generativa", "ia-dia-a-dia", "ia-etica", "ia-profissoes"),
  },
  robotica: {
    chaves: /robotica|\brobos?\b/,
    itens: ids("rob-o-que-e", "rob-tipos", "rob-partes", "rob-eletricidade", "rob-sensores", "rob-atuadores", "rob-controlador", "rob-programacao", "rob-seguranca", "ia-rob"),
  },
};

// Itens que combinam bem com um assunto específico (para a apresentação não ficar curta demais).
export const RELACIONADOS = {
  "ia-o-que-e": ["ia-dados", "ia-aprendizado", "ia-dia-a-dia", "ia-etica"],
  "ia-dados": ["ia-aprendizado", "ia-etica"],
  "ia-aprendizado": ["ia-dados", "ia-redes", "ia-visao"],
  "ia-redes": ["ia-aprendizado", "ia-visao"],
  "ia-visao": ["ia-redes", "ia-rob"],
  "ia-generativa": ["ia-aprendizado", "ia-etica", "ia-profissoes"],
  "ia-dia-a-dia": ["ia-o-que-e", "ia-profissoes"],
  "ia-etica": ["ia-dados", "ia-generativa"],
  "ia-profissoes": ["ia-dia-a-dia", "ia-etica"],
  "rob-o-que-e": ["rob-tipos", "rob-partes", "rob-sensores"],
  "rob-tipos": ["rob-o-que-e", "rob-partes"],
  "rob-partes": ["rob-sensores", "rob-atuadores", "rob-controlador"],
  "rob-eletricidade": ["rob-partes", "rob-controlador", "rob-seguranca"],
  "rob-sensores": ["rob-partes", "rob-controlador", "rob-programacao"],
  "rob-atuadores": ["rob-eletricidade", "rob-controlador", "rob-programacao"],
  "rob-controlador": ["rob-sensores", "rob-programacao", "rob-eletricidade"],
  "rob-programacao": ["rob-controlador", "rob-sensores", "rob-atuadores"],
  "rob-seguranca": ["rob-eletricidade", "rob-partes"],
  "ia-rob": ["ia-visao", "ia-aprendizado", "rob-sensores"],
};
export const itemPorId = (id) => porId[id];
