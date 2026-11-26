"use strict";

(function () {
  /* SUPORTE E PREFERÊNCIAS Usa o cursor personalizado apenas com mouse preciso, animações permitidas e as APIs necessárias. */

  if (
    typeof window.matchMedia !== "function" ||
    typeof window.requestAnimationFrame !== "function" ||
    typeof window.cancelAnimationFrame !== "function" ||
    typeof window.MutationObserver !== "function" ||
    typeof document.elementFromPoint !== "function"
  ) {
    return;
  }

  const mousePreciso = window.matchMedia("(hover: hover) and (pointer: fine)");
  const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coresForcadas = window.matchMedia("(forced-colors: active)");
  const raiz = document.documentElement;
  const tamanhoMoldura = 35;
  const espacamentoAlvo = 7;
  const suavidade = 0.3;
  const interativos = "a[href],button,summary,[role='button'],[role='tab']";
  const zonasNativas = "input,textarea,select,[contenteditable]:not([contenteditable='false']),iframe,object,embed,[data-cursor-nativo]";
  let ativo = false;
  let quadroPendente = null;
  let posicaoX = 0;
  let posicaoY = 0;
  let molduraAtual = null;
  let molduraDestino = null;
  let quadrosEstaveis = 0;

  /* ELEMENTOS VISUAIS Cria os quatro cantos e o ponto sem adicionar elementos à navegação por teclado. */

  const cursor = document.createElement("div");
  cursor.className = "cursor-personalizado";
  cursor.setAttribute("aria-hidden", "true");
  cursor.style.pointerEvents = "none";
  const moldura = document.createElement("div");
  moldura.className = "cursor-moldura";
  ["se", "sd", "ie", "id"].forEach(function (posicao) {
    const canto = document.createElement("span");
    canto.className = "cursor-canto cursor-canto-" + posicao;
    moldura.appendChild(canto);
  });
  const ponto = document.createElement("span");
  ponto.className = "cursor-ponto";
  cursor.appendChild(moldura);
  cursor.appendChild(ponto);
  (document.body || raiz).appendChild(cursor);

  /* CURSOR NATIVO Restaura o ponteiro antes de ocultar a moldura e cancela qualquer quadro de animação pendente. */

  function ocultarCursor() {
    raiz.classList.remove("cursor-personalizado-ativo");
    cursor.classList.remove("visivel");
    ativo = false;
    molduraAtual = null;
    if (quadroPendente !== null) {
      window.cancelAnimationFrame(quadroPendente);
      quadroPendente = null;
    }
  }

  function preferenciasPermitem() {
    return mousePreciso.matches && !movimentoReduzido.matches && !coresForcadas.matches;
  }

  function existeDialogoAberto() {
    return document.querySelector("dialog[open]") !== null;
  }

  function exigeCursorNativo(elemento) {
    return !elemento || !elemento.closest || elemento.closest(zonasNativas) !== null;
  }

  /* LIMITES DA MOLDURA Mantém a moldura de 35 pixels ou o contorno do botão dentro da área visível da janela. */

  function limitarMoldura(esquerda, topo, direita, base) {
    const larguraTela = Math.max(0, window.innerWidth);
    const alturaTela = Math.max(0, window.innerHeight);
    const x = Math.max(0, Math.min(larguraTela, esquerda));
    const y = Math.max(0, Math.min(alturaTela, topo));
    const fimX = Math.max(x, Math.min(larguraTela, direita));
    const fimY = Math.max(y, Math.min(alturaTela, base));
    return { x: x, y: y, largura: fimX - x, altura: fimY - y };
  }

  function atualizarDestino(elemento) {
    let alvo = elemento.closest(interativos);
    if (alvo && (alvo.disabled || alvo.getAttribute("aria-disabled") === "true" || alvo.closest("[inert]"))) {
      alvo = null;
    }
    if (alvo && alvo.classList.contains("cinema-card-abrir")) {
      alvo = alvo.closest(".cinema-card") || alvo;
    }
    if (alvo && alvo.classList.contains("projeto-link")) {
      alvo = alvo.closest(".projeto-card") || alvo;
    }
    if (alvo) {
      const limites = alvo.getBoundingClientRect();
      if (limites.width > 0 && limites.height > 0) {
        molduraDestino = limitarMoldura(limites.left - espacamentoAlvo, limites.top - espacamentoAlvo, limites.right + espacamentoAlvo, limites.bottom + espacamentoAlvo);
        return;
      }
    }
    const metadeMoldura = tamanhoMoldura / 2;
    molduraDestino = limitarMoldura(posicaoX - metadeMoldura, posicaoY - metadeMoldura, posicaoX + metadeMoldura, posicaoY + metadeMoldura);
  }

  /* ANIMAÇÃO SUAVE Aproxima a moldura do destino a cada quadro e interrompe a animação quando os valores se estabilizam. */

  function desenharMoldura() {
    moldura.style.transform = "translate3d(" + molduraAtual.x + "px," + molduraAtual.y + "px,0)";
    moldura.style.width = molduraAtual.largura + "px";
    moldura.style.height = molduraAtual.altura + "px";
  }

  function animarMoldura() {
    quadroPendente = null;
    if (!ativo) {
      return;
    }
    const elemento = document.elementFromPoint(posicaoX, posicaoY);
    if (!preferenciasPermitem() || existeDialogoAberto() || document.hidden || exigeCursorNativo(elemento)) {
      ocultarCursor();
      return;
    }
    const destinoAnterior = molduraDestino;
    atualizarDestino(elemento);
    let terminou = true;
    let limitesMudaram = false;
    ["x", "y", "largura", "altura"].forEach(function (campo) {
      if (Math.abs(molduraDestino[campo] - destinoAnterior[campo]) > 0.01) {
        limitesMudaram = true;
      }
      const distancia = molduraDestino[campo] - molduraAtual[campo];
      if (Math.abs(distancia) > 0.1) {
        molduraAtual[campo] += distancia * suavidade;
        terminou = false;
      } else {
        molduraAtual[campo] = molduraDestino[campo];
      }
    });
    desenharMoldura();
    quadrosEstaveis = terminou && !limitesMudaram ? quadrosEstaveis + 1 : 0;
    if (quadrosEstaveis < 2) {
      agendarMoldura();
    }
  }

  function agendarMoldura() {
    if (ativo && quadroPendente === null) {
      quadroPendente = window.requestAnimationFrame(animarMoldura);
    }
  }

  /* MOVIMENTO DO MOUSE O ponto acompanha a posição exata; a moldura se ajusta ao botão ou link sob o ponteiro. */

  function atualizarCursor(elemento) {
    if (!preferenciasPermitem() || existeDialogoAberto() || document.hidden || exigeCursorNativo(elemento)) {
      ocultarCursor();
      return;
    }
    atualizarDestino(elemento);
    quadrosEstaveis = 0;
    ponto.style.transform = "translate3d(" + posicaoX + "px," + posicaoY + "px,0)";
    if (!ativo) {
      molduraAtual = Object.assign({}, molduraDestino);
      desenharMoldura();
      cursor.classList.add("visivel");
      raiz.classList.add("cursor-personalizado-ativo");
      ativo = true;
    }
    agendarMoldura();
  }

  document.addEventListener("pointermove", function (evento) {
    if (evento.pointerType !== "mouse") {
      ocultarCursor();
      return;
    }
    posicaoX = evento.clientX;
    posicaoY = evento.clientY;
    atualizarCursor(evento.target);
  }, { passive: true });

  document.addEventListener("pointerover", function (evento) {
    if (evento.pointerType !== "mouse") {
      ocultarCursor();
    } else if (ativo) {
      atualizarCursor(evento.target);
    }
  }, { passive: true });

  /* SAÍDA E TECLADO Devolve o cursor nativo ao sair da página, trocar de janela, abrir o menu de contexto ou usar o teclado. */

  function verificarSaida(evento) {
    if (evento.relatedTarget === null) {
      ocultarCursor();
    }
  }

  document.addEventListener("pointerout", verificarSaida, { passive: true });
  document.addEventListener("pointerleave", verificarSaida, { passive: true });
  document.addEventListener("keydown", ocultarCursor);
  document.addEventListener("contextmenu", ocultarCursor);
  window.addEventListener("blur", ocultarCursor);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      ocultarCursor();
    }
  });

  /* ROLAGEM E TAMANHO Reavalia o elemento sob o mouse quando a página se move, sem manter uma animação ociosa. */

  function atualizarAlvoParado() {
    if (!ativo) {
      return;
    }
    if (posicaoX < 0 || posicaoY < 0 || posicaoX >= window.innerWidth || posicaoY >= window.innerHeight) {
      ocultarCursor();
      return;
    }
    atualizarCursor(document.elementFromPoint(posicaoX, posicaoY));
  }

  window.addEventListener("scroll", atualizarAlvoParado, { passive: true, capture: true });
  window.addEventListener("resize", atualizarAlvoParado, { passive: true });

  /* PREFERÊNCIAS E DIÁLOGOS Mantém o cursor nativo com menos movimento, alto contraste ou qualquer janela dialog aberta. */

  [mousePreciso, movimentoReduzido, coresForcadas].forEach(function (preferencia) {
    if (typeof preferencia.addEventListener === "function") {
      preferencia.addEventListener("change", ocultarCursor);
    } else if (typeof preferencia.addListener === "function") {
      preferencia.addListener(ocultarCursor);
    }
  });

  const observadorDialogos = new window.MutationObserver(function () {
    if (existeDialogoAberto()) {
      ocultarCursor();
    }
  });
  observadorDialogos.observe(raiz, { subtree: true, attributes: true, attributeFilter: ["open"], childList: true });
})();
