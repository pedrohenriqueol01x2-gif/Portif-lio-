/* CATÁLOGO DE CINEMA Guarda o ranking informado por Pedro e os filmes de cada franquia, sem depender de serviços externos. */
window.CINEMA_FILMES = [
  {
    id: "piratas",
    titulo: "Piratas do Caribe",
    ranking: 1,
    generos: ["Aventura", "Fantasia", "Ação"],
    descricao: "Mares desconhecidos, tesouros amaldiçoados e alianças improváveis cruzam as aventuras de Jack Sparrow, Will Turner e Elizabeth Swann.",
    filmes: [
      { titulo: "Piratas do Caribe: A Maldição do Pérola Negra", ano: 2003 },
      { titulo: "Piratas do Caribe: O Baú da Morte", ano: 2006 },
      { titulo: "Piratas do Caribe: No Fim do Mundo", ano: 2007 },
      { titulo: "Piratas do Caribe: Navegando em Águas Misteriosas", ano: 2011 },
      { titulo: "Piratas do Caribe: A Vingança de Salazar", ano: 2017 }
    ],
    poster: "img/cinema/piratas.webp"
  },
  {
    id: "homem-de-ferro",
    titulo: "Homem de Ferro",
    ranking: 2,
    generos: ["Ação", "Ficção científica"],
    descricao: "Tony Stark transforma sua habilidade como inventor em uma armadura e passa a enfrentar as consequências de suas próprias criações.",
    filmes: [
      { titulo: "Homem de Ferro", ano: 2008 },
      { titulo: "Homem de Ferro 2", ano: 2010 },
      { titulo: "Homem de Ferro 3", ano: 2013 }
    ],
    poster: "img/cinema/homem-de-ferro.webp"
  },
  {
    id: "john-wick",
    titulo: "John Wick",
    ranking: 3,
    generos: ["Ação", "Suspense"],
    descricao: "Um assassino aposentado retorna ao submundo do crime e enfrenta organizações, alianças e regras que tornam cada tentativa de escapar mais perigosa.",
    filmes: [
      { titulo: "John Wick - De Volta ao Jogo", ano: 2014 },
      { titulo: "John Wick: Um Novo Dia para Matar", ano: 2017 },
      { titulo: "John Wick 3: Parabellum", ano: 2019 },
      { titulo: "John Wick 4: Baba Yaga", ano: 2023 }
    ],
    poster: "img/cinema/john-wick.webp"
  },
  {
    id: "vingadores",
    titulo: "Vingadores",
    ranking: 4,
    generos: ["Ação", "Aventura", "Ficção científica"],
    descricao: "Heróis com histórias e poderes diferentes precisam agir em equipe para enfrentar ameaças que ultrapassam os limites da Terra.",
    filmes: [
      { titulo: "Os Vingadores", ano: 2012 },
      { titulo: "Vingadores: Era de Ultron", ano: 2015 },
      { titulo: "Vingadores: Guerra Infinita", ano: 2018 },
      { titulo: "Vingadores: Ultimato", ano: 2019 }
    ],
    poster: "img/cinema/vingadores.webp"
  },
  {
    id: "monsterverse",
    titulo: "MonsterVerse — Godzilla e Kong",
    ranking: 5,
    generos: ["Ação", "Aventura", "Ficção científica"],
    descricao: "Godzilla, Kong e outros Titãs revelam um mundo de criaturas gigantescas e colocam em disputa o equilíbrio entre a humanidade e a natureza.",
    filmes: [
      { titulo: "Godzilla", ano: 2014 },
      { titulo: "Kong: A Ilha da Caveira", ano: 2017 },
      { titulo: "Godzilla II: Rei dos Monstros", ano: 2019 },
      { titulo: "Godzilla vs. Kong", ano: 2021 },
      { titulo: "Godzilla e Kong: O Novo Império", ano: 2024 }
    ],
    poster: "img/cinema/monsterverse.webp"
  },
  {
    id: "percy-jackson",
    titulo: "Percy Jackson",
    ranking: 6,
    generos: ["Aventura", "Fantasia"],
    descricao: "Ao descobrir sua ligação com os deuses gregos, Percy entra em uma jornada de amizade, monstros e missões inspiradas na mitologia.",
    filmes: [
      { titulo: "Percy Jackson e o Ladrão de Raios", ano: 2010 },
      { titulo: "Percy Jackson e o Mar de Monstros", ano: 2013 }
    ],
    poster: "img/cinema/percy-jackson.webp"
  },
  {
    id: "epic",
    titulo: "Epic: O Reino Escondido",
    ranking: 7,
    generos: ["Animação", "Aventura", "Fantasia"],
    descricao: "Uma jovem é transportada para um universo minúsculo dentro da floresta e se envolve na luta de seus habitantes para proteger a vida ao redor.",
    filmes: [{ titulo: "Epic: O Reino Escondido", ano: 2013 }],
    poster: "img/cinema/epic.webp"
  },
  {
    id: "gulliver",
    titulo: "As Viagens de Gulliver",
    ranking: 8,
    generos: ["Aventura", "Comédia", "Fantasia"],
    descricao: "Uma viagem leva Gulliver a uma ilha habitada por pessoas minúsculas, onde seu tamanho transforma qualquer situação em uma grande confusão.",
    filmes: [{ titulo: "As Viagens de Gulliver", ano: 2010 }],
    poster: "img/cinema/gulliver.webp"
  },
  {
    id: "viagem-centro-terra",
    titulo: "Viagem ao Centro da Terra",
    ranking: 9,
    generos: ["Aventura", "Fantasia", "Família"],
    descricao: "Expedições inspiradas nas histórias de Júlio Verne levam seus aventureiros a paisagens subterrâneas e ilhas onde o impossível ganha forma.",
    filmes: [
      { titulo: "Viagem ao Centro da Terra", ano: 2008 },
      { titulo: "Viagem 2: A Ilha Misteriosa", ano: 2012 }
    ],
    poster: "img/cinema/viagem-centro-terra.webp"
  },
  {
    id: "mib",
    titulo: "MIB: Homens de Preto",
    ranking: 10,
    generos: ["Ficção científica", "Comédia", "Ação"],
    descricao: "Agentes de uma organização secreta administram a presença de extraterrestres na Terra, entre ameaças intergalácticas e situações inesperadas.",
    filmes: [
      { titulo: "Homens de Preto", ano: 1997 },
      { titulo: "Homens de Preto II", ano: 2002 },
      { titulo: "Homens de Preto 3", ano: 2012 },
      { titulo: "MIB: Internacional", ano: 2019 }
    ],
    poster: "img/cinema/mib.webp"
  }
];
