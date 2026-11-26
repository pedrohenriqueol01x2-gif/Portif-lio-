"use strict";

(function () {
  /* ELEMENTOS DOS JOGOS Reúne os dados e os elementos usados apenas nesta seção da página pessoal. */

  const jogos = window.JOGOS_FAVORITOS || [];
  const secao = document.getElementById("jogos-secao");
  const podio = document.getElementById("jogos-podio");
  const carrossel = document.getElementById("jogos-ranking");
  const biblioteca = document.getElementById("jogos-biblioteca-grade");
  const busca = document.getElementById("jogos-busca");
  const genero = document.getElementById("jogos-genero");
  const resultados = document.getElementById("jogos-resultados");
  const vazio = document.getElementById("jogos-vazio");
  const anterior = document.getElementById("jogos-anterior");
  const proximo = document.getElementById("jogos-proximo");
  const posicao = document.getElementById("jogos-posicao");
  const modal = document.getElementById("jogos-modal");
  const fechar = document.getElementById("jogos-fechar");
  const preferenciaMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  let botaoDeOrigem = null;
  let tempoDeFechamento = null;
  let observador = null;

  if (!jogos.length || !secao || !podio || !carrossel || !biblioteca || !modal) {
    return;
  }

  /* INFORMAÇÕES DOS JOGOS Calcula a quantidade e o período usando os títulos incluídos em cada seleção. */

  function quantidadeDeJogos(jogo) {
    return jogo.jogos.length + (jogo.jogos.length === 1 ? " jogo" : " jogos");
  }

  function periodoDoJogo(jogo) {
    const anos = jogo.jogos.map(function (item) { return item.ano; });
    const primeiro = Math.min.apply(null, anos);
    const ultimo = Math.max.apply(null, anos);
    return primeiro === ultimo ? String(primeiro) : primeiro + "–" + ultimo;
  }

  function criarElemento(nome, classe, texto) {
    const elemento = document.createElement(nome);
    elemento.className = classe;
    if (texto !== undefined) {
      elemento.textContent = texto;
    }
    return elemento;
  }

  /* CARDS DA COLEÇÃO Monta os cartões com capa, título, posição e quantidade, sem repetir o HTML de cada jogo. */

  function criarCard(jogo, noPodio) {
    const card = criarElemento("article", "cinema-card");
    const cartaz = criarElemento("div", "cinema-cartaz");
    const imagem = document.createElement("img");
    imagem.src = jogo.poster;
    imagem.alt = "";
    imagem.width = 400;
    imagem.height = 600;
    imagem.loading = "lazy";
    imagem.decoding = "async";
    cartaz.appendChild(imagem);

    if (jogo.ranking) {
      const numero = criarElemento("span", "cinema-posicao-card", String(jogo.ranking).padStart(2, "0"));
      numero.setAttribute("aria-hidden", "true");
      cartaz.appendChild(numero);
    }

    if (noPodio) {
      card.classList.add("cinema-card-podio", "cinema-medalha-" + jogo.ranking);
    }

    const conteudo = criarElemento("div", "cinema-card-conteudo");
    const titulo = criarElemento("h3", "cinema-card-titulo");
    const botao = criarElemento("button", "cinema-card-abrir", jogo.titulo);
    botao.type = "button";
    botao.dataset.jogo = jogo.id;
    botao.setAttribute("aria-label", "Explorar " + jogo.titulo + (jogo.ranking ? ", " + jogo.ranking + "º no ranking" : "") + ", " + quantidadeDeJogos(jogo));
    botao.setAttribute("aria-haspopup", "dialog");
    titulo.appendChild(botao);
    conteudo.appendChild(titulo);
    conteudo.appendChild(criarElemento("p", "cinema-card-meta", periodoDoJogo(jogo) + " · " + quantidadeDeJogos(jogo)));
    conteudo.appendChild(criarElemento("span", "cinema-card-acao", "Explorar " + (jogo.jogos.length === 1 ? "jogo" : "seleção")));
    card.appendChild(cartaz);
    card.appendChild(conteudo);
    return card;
  }

  const ranking = jogos.filter(function (jogo) { return jogo.ranking !== null; }).sort(function (a, b) { return a.ranking - b.ranking; });

  ranking.forEach(function (jogo) {
    if (jogo.ranking <= 3) {
      podio.appendChild(criarCard(jogo, true));
    } else {
      carrossel.appendChild(criarCard(jogo, false));
    }
  });

  /* BUSCA E GÊNEROS Filtra a biblioteca por títulos ou gêneros, desconsiderando maiúsculas e acentos. */

  function normalizarTexto(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
  }

  const generos = [];
  jogos.forEach(function (jogo) {
    jogo.generos.forEach(function (nome) {
      if (!generos.includes(nome)) {
        generos.push(nome);
      }
    });
  });
  generos.sort(function (a, b) { return a.localeCompare(b, "pt-BR"); });
  generos.forEach(function (nome) {
    const opcao = document.createElement("option");
    opcao.value = nome;
    opcao.textContent = nome;
    genero.appendChild(opcao);
  });

  function atualizarBiblioteca() {
    const termo = normalizarTexto(busca.value);
    const selecionados = jogos.filter(function (jogo) {
      const titulos = [jogo.titulo].concat(jogo.jogos.map(function (item) { return item.titulo; })).join(" ");
      return normalizarTexto(titulos).includes(termo) && (!genero.value || jogo.generos.includes(genero.value));
    });
    biblioteca.replaceChildren();
    const grupo = document.createDocumentFragment();
    selecionados.forEach(function (jogo) { grupo.appendChild(criarCard(jogo, false)); });
    biblioteca.appendChild(grupo);
    resultados.textContent = selecionados.length + (selecionados.length === 1 ? " título encontrado" : " títulos encontrados");
    vazio.hidden = selecionados.length !== 0;
  }

  busca.addEventListener("input", atualizarBiblioteca);
  genero.addEventListener("change", atualizarBiblioteca);
  atualizarBiblioteca();

  /* JANELA DE DETALHES Preenche o diálogo com a descrição e os jogos da seleção e devolve o foco ao botão de origem ao fechar. */

  function abrirJogo(id, origem) {
    const jogo = jogos.find(function (item) { return item.id === id; });
    if (!jogo || modal.open) {
      return;
    }
    botaoDeOrigem = origem;
    document.getElementById("jogos-modal-titulo").textContent = jogo.titulo;
    const imagem = document.getElementById("jogos-modal-poster");
    imagem.src = jogo.poster;
    imagem.alt = "Capa de " + jogo.titulo + ".";
    document.getElementById("jogos-modal-meta").textContent = (jogo.ranking ? jogo.ranking + "º no meu ranking · " : "Na minha biblioteca · ") + periodoDoJogo(jogo) + " · " + quantidadeDeJogos(jogo);
    document.getElementById("jogos-modal-generos").textContent = jogo.generos.join(" · ");
    document.getElementById("jogos-modal-descricao").textContent = jogo.descricao;
    const lista = document.getElementById("jogos-modal-lista");
    lista.replaceChildren();
    jogo.jogos.forEach(function (item) {
      const linha = document.createElement("li");
      linha.textContent = item.titulo + " (" + item.ano + ")";
      lista.appendChild(linha);
    });
    modal.classList.remove("cinema-modal-saindo");
    modal.classList.add("cinema-modal-entrando");
    document.body.classList.add("cinema-modal-aberto");
    modal.showModal();
    fechar.focus();
  }

  function fecharModal() {
    if (!modal.open || tempoDeFechamento !== null) {
      return;
    }
    if (preferenciaMovimento.matches) {
      modal.close();
      return;
    }
    modal.classList.remove("cinema-modal-entrando");
    modal.classList.add("cinema-modal-saindo");
    tempoDeFechamento = window.setTimeout(function () {
      tempoDeFechamento = null;
      modal.close();
    }, 160);
  }

  document.addEventListener("click", function (evento) {
    const botao = evento.target.closest("[data-jogo]");
    if (botao && secao.contains(botao)) {
      abrirJogo(botao.dataset.jogo, botao);
    }
  });
  fechar.addEventListener("click", fecharModal);
  modal.addEventListener("cancel", function (evento) {
    evento.preventDefault();
    fecharModal();
  });
  modal.addEventListener("click", function (evento) {
    const limites = modal.getBoundingClientRect();
    if (evento.target === modal && (evento.clientX < limites.left || evento.clientX > limites.right || evento.clientY < limites.top || evento.clientY > limites.bottom)) {
      fecharModal();
    }
  });
  modal.addEventListener("close", function () {
    window.clearTimeout(tempoDeFechamento);
    tempoDeFechamento = null;
    document.body.classList.remove("cinema-modal-aberto");
    modal.classList.remove("cinema-modal-entrando", "cinema-modal-saindo");
    if (botaoDeOrigem && botaoDeOrigem.isConnected) {
      botaoDeOrigem.focus({ preventScroll: true });
    }
  });

  /* CARROSSEL HORIZONTAL Usa rolagem nativa para toque e permite avançar por botões, teclado ou roda do mouse. */

  function atualizarCarrossel() {
    const maximo = Math.max(0, carrossel.scrollWidth - carrossel.clientWidth);
    anterior.setAttribute("aria-disabled", String(carrossel.scrollLeft <= 2));
    proximo.setAttribute("aria-disabled", String(carrossel.scrollLeft >= maximo - 2));
    const limite = carrossel.getBoundingClientRect().left;
    let maisProximo = 0;
    let distancia = Infinity;
    Array.from(carrossel.children).forEach(function (card, indice) {
      const diferenca = Math.abs(card.getBoundingClientRect().left - limite);
      if (diferenca < distancia) {
        distancia = diferenca;
        maisProximo = indice;
      }
    });
    const jogo = ranking[maisProximo + 3];
    if (jogo) {
      const mensagem = jogo.ranking + "º de " + ranking.length + " · " + jogo.titulo;
      if (posicao.textContent !== mensagem) {
        posicao.textContent = mensagem;
      }
    }
  }

  function moverCarrossel(direcao) {
    const card = carrossel.firstElementChild;
    const espaco = parseFloat(window.getComputedStyle(carrossel).columnGap) || 24;
    const passo = card ? card.getBoundingClientRect().width + espaco : carrossel.clientWidth;
    carrossel.scrollBy({ left: direcao * passo, behavior: preferenciaMovimento.matches ? "auto" : "smooth" });
  }

  anterior.addEventListener("click", function () { moverCarrossel(-1); });
  proximo.addEventListener("click", function () { moverCarrossel(1); });
  carrossel.addEventListener("keydown", function (evento) {
    if (evento.target !== carrossel || evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) {
      return;
    }
    if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
      evento.preventDefault();
      moverCarrossel(evento.key === "ArrowLeft" ? -1 : 1);
    }
  });
  carrossel.addEventListener("wheel", function (evento) {
    if (evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey || evento.defaultPrevented || !evento.cancelable || Math.abs(evento.deltaX) >= Math.abs(evento.deltaY)) {
      return;
    }
    const maximo = carrossel.scrollWidth - carrossel.clientWidth;
    const podeMover = evento.deltaY > 0 ? carrossel.scrollLeft < maximo - 2 : carrossel.scrollLeft > 2;
    if (!podeMover || maximo <= 0) {
      return;
    }
    const unidade = evento.deltaMode === 1 ? 16 : evento.deltaMode === 2 ? carrossel.clientHeight : 1;
    evento.preventDefault();
    carrossel.scrollLeft += evento.deltaY * unidade;
  }, { passive: false });

  let carrosselPendente = false;
  carrossel.addEventListener("scroll", function () {
    if (!carrosselPendente) {
      carrosselPendente = true;
      window.requestAnimationFrame(function () {
        atualizarCarrossel();
        carrosselPendente = false;
      });
    }
  }, { passive: true });
  window.addEventListener("resize", atualizarCarrossel);
  atualizarCarrossel();

  /* MOVIMENTO ACESSÍVEL Revela os blocos ao entrar na tela e move discretamente o banner, respeitando a preferência por menos movimento. */

  const hero = document.getElementById("jogos-hero");
  const revelados = secao.querySelectorAll(".cinema-revelar");

  function configurarMovimento() {
    if (observador) {
      observador.disconnect();
    }
    secao.classList.remove("cinema-com-movimento");
    if (preferenciaMovimento.matches) {
      if (hero) { hero.style.setProperty("--cinema-parallax", "0px"); }
      revelados.forEach(function (elemento) { elemento.classList.add("visivel"); });
      return;
    }
    if ("IntersectionObserver" in window) {
      observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            observador.unobserve(entrada.target);
          }
        });
      }, { threshold: 0.08 });
      secao.classList.add("cinema-com-movimento");
      revelados.forEach(function (elemento) { observador.observe(elemento); });
    }
  }

  let movimentoPendente = false;
  function atualizarProfundidade() {
    movimentoPendente = false;
    if (!hero || preferenciaMovimento.matches) { return; }
    const limites = hero.getBoundingClientRect();
    const percurso = Math.max(1, window.innerHeight + limites.height);
    const progresso = Math.max(0, Math.min(1, (window.innerHeight - limites.top) / percurso));
    hero.style.setProperty("--cinema-parallax", (progresso * 24).toFixed(1) + "px");
  }
  window.addEventListener("scroll", function () {
    if (!movimentoPendente && !preferenciaMovimento.matches) {
      movimentoPendente = true;
      window.requestAnimationFrame(atualizarProfundidade);
    }
  }, { passive: true });
  preferenciaMovimento.addEventListener("change", function () {
    configurarMovimento();
    atualizarProfundidade();
    if (preferenciaMovimento.matches && tempoDeFechamento !== null) {
      window.clearTimeout(tempoDeFechamento);
      tempoDeFechamento = null;
      modal.close();
    }
  });
  configurarMovimento();
  atualizarProfundidade();
})();
