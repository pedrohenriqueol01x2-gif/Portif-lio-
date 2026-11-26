"use strict";

(function () {
  /* ELEMENTOS DO CINEMA Reúne os dados e os elementos usados apenas nesta seção da página pessoal. */

  const filmes = window.CINEMA_FILMES || [];
  const secao = document.getElementById("cinema-secao");
  const podio = document.getElementById("cinema-podio");
  const carrossel = document.getElementById("cinema-ranking");
  const biblioteca = document.getElementById("cinema-biblioteca-grade");
  const busca = document.getElementById("cinema-busca");
  const genero = document.getElementById("cinema-genero");
  const resultados = document.getElementById("cinema-resultados");
  const vazio = document.getElementById("cinema-vazio");
  const anterior = document.getElementById("cinema-anterior");
  const proximo = document.getElementById("cinema-proximo");
  const posicao = document.getElementById("cinema-posicao");
  const modal = document.getElementById("cinema-modal");
  const fechar = document.getElementById("cinema-fechar");
  const preferenciaMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  let botaoDeOrigem = null;
  let tempoDeFechamento = null;
  let observador = null;

  if (!filmes.length || !secao || !podio || !carrossel || !biblioteca || !modal) {
    return;
  }

  /* INFORMAÇÕES DOS FILMES Calcula a quantidade e o período usando a lista de lançamentos de cada franquia. */

  function quantidadeDeFilmes(filme) {
    return filme.filmes.length + (filme.filmes.length === 1 ? " filme" : " filmes");
  }

  function periodoDoFilme(filme) {
    const anos = filme.filmes.map(function (item) { return item.ano; });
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

  /* CARDS DA COLEÇÃO Monta os cartões com pôster, título, posição e quantidade, sem repetir o HTML de cada filme. */

  function criarCard(filme, noPodio) {
    const card = criarElemento("article", "cinema-card");
    const cartaz = criarElemento("div", "cinema-cartaz");
    const imagem = document.createElement("img");
    imagem.src = filme.poster;
    imagem.alt = "";
    imagem.width = 400;
    imagem.height = 600;
    imagem.loading = "lazy";
    imagem.decoding = "async";
    cartaz.appendChild(imagem);

    if (filme.ranking) {
      const numero = criarElemento("span", "cinema-posicao-card", String(filme.ranking).padStart(2, "0"));
      numero.setAttribute("aria-hidden", "true");
      cartaz.appendChild(numero);
    }

    if (noPodio) {
      card.classList.add("cinema-card-podio", "cinema-medalha-" + filme.ranking);
    }

    const conteudo = criarElemento("div", "cinema-card-conteudo");
    const titulo = criarElemento("h3", "cinema-card-titulo");
    const botao = criarElemento("button", "cinema-card-abrir", filme.titulo);
    botao.type = "button";
    botao.dataset.filme = filme.id;
    botao.setAttribute("aria-label", "Explorar " + filme.titulo + (filme.ranking ? ", " + filme.ranking + "º no ranking" : "") + ", " + quantidadeDeFilmes(filme));
    botao.setAttribute("aria-haspopup", "dialog");
    titulo.appendChild(botao);
    conteudo.appendChild(titulo);
    conteudo.appendChild(criarElemento("p", "cinema-card-meta", periodoDoFilme(filme) + " · " + quantidadeDeFilmes(filme)));
    conteudo.appendChild(criarElemento("span", "cinema-card-acao", "Explorar " + (filme.filmes.length === 1 ? "filme" : "franquia")));
    card.appendChild(cartaz);
    card.appendChild(conteudo);
    return card;
  }

  const ranking = filmes.filter(function (filme) { return filme.ranking !== null; }).sort(function (a, b) { return a.ranking - b.ranking; });

  ranking.forEach(function (filme) {
    if (filme.ranking <= 3) {
      podio.appendChild(criarCard(filme, true));
    } else {
      carrossel.appendChild(criarCard(filme, false));
    }
  });

  /* BUSCA E GÊNEROS Filtra a biblioteca por títulos ou gêneros, desconsiderando maiúsculas e acentos. */

  function normalizarTexto(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
  }

  const generos = [];
  filmes.forEach(function (filme) {
    filme.generos.forEach(function (nome) {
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
    const selecionados = filmes.filter(function (filme) {
      const titulos = [filme.titulo].concat(filme.filmes.map(function (item) { return item.titulo; })).join(" ");
      return normalizarTexto(titulos).includes(termo) && (!genero.value || filme.generos.includes(genero.value));
    });
    biblioteca.replaceChildren();
    const grupo = document.createDocumentFragment();
    selecionados.forEach(function (filme) { grupo.appendChild(criarCard(filme, false)); });
    biblioteca.appendChild(grupo);
    resultados.textContent = selecionados.length + (selecionados.length === 1 ? " título encontrado" : " títulos encontrados");
    vazio.hidden = selecionados.length !== 0;
  }

  busca.addEventListener("input", atualizarBiblioteca);
  genero.addEventListener("change", atualizarBiblioteca);
  atualizarBiblioteca();

  /* JANELA DE DETALHES Preenche o diálogo com a sinopse e os filmes da franquia e devolve o foco ao botão de origem ao fechar. */

  function abrirFilme(id, origem) {
    const filme = filmes.find(function (item) { return item.id === id; });
    if (!filme || modal.open) {
      return;
    }
    botaoDeOrigem = origem;
    document.getElementById("cinema-modal-titulo").textContent = filme.titulo;
    const imagem = document.getElementById("cinema-modal-poster");
    imagem.src = filme.poster;
    imagem.alt = "Pôster de " + filme.titulo + ".";
    document.getElementById("cinema-modal-meta").textContent = (filme.ranking ? filme.ranking + "º no meu ranking · " : "Na minha biblioteca · ") + periodoDoFilme(filme) + " · " + quantidadeDeFilmes(filme);
    document.getElementById("cinema-modal-generos").textContent = filme.generos.join(" · ");
    document.getElementById("cinema-modal-descricao").textContent = filme.descricao;
    const lista = document.getElementById("cinema-modal-lista");
    lista.replaceChildren();
    filme.filmes.forEach(function (item) {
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
    const botao = evento.target.closest("[data-filme]");
    if (botao && secao.contains(botao)) {
      abrirFilme(botao.dataset.filme, botao);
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
    const filme = ranking[maisProximo + 3];
    if (filme) {
      const mensagem = filme.ranking + "º de 10 · " + filme.titulo;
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

  const hero = document.getElementById("cinema-hero");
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
