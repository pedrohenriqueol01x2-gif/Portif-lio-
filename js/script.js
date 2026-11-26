/* CONFIGURAÇÃO Ativa verificações do JavaScript e informa ao CSS que as interações estão disponíveis. */

"use strict";
document.documentElement.classList.add("js");

/* MENU DO CELULAR Abre e fecha a navegação. O estado aria-expanded acompanha o menu, e Escape devolve o foco ao botão. */

const botaoMenu = document.getElementById("menu-botao");
const menu = document.getElementById("menu");

function fecharMenu() {
  menu.classList.remove("aberto");
  botaoMenu.setAttribute("aria-expanded", "false");
}

botaoMenu.addEventListener("click", function () {
  const estaAberto = menu.classList.toggle("aberto");
  botaoMenu.setAttribute("aria-expanded", String(estaAberto));
});

const linksMenu = menu.querySelectorAll("a");
linksMenu.forEach(function (link) {
  link.addEventListener("click", fecharMenu);
});

document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && menu.classList.contains("aberto")) {
    fecharMenu();
    botaoMenu.focus();
  }
});

/* DETALHES DOS PROJETOS O botão nativo cobre o card pelo CSS e mantém Enter, Espaço e o retorno de foco do dialog. */

const botoesProjetos = document.querySelectorAll("[data-projeto]");
let gestoProjeto = null;

function acompanharGestoProjeto(evento) {
  if (!gestoProjeto || evento.pointerId !== gestoProjeto.pointerId) {
    return;
  }

  const distanciaHorizontal = Math.abs(evento.clientX - gestoProjeto.inicioX);
  const distanciaVertical = Math.abs(evento.clientY - gestoProjeto.inicioY);
  if (distanciaHorizontal > 8 && distanciaHorizontal > distanciaVertical) {
    gestoProjeto.arrastouHorizontalmente = true;
  }
}

/* GESTOS NOS CARDS Observa o ponteiro sem cancelar a rolagem nativa. Somente o clique após arrastar na horizontal é descartado. */

document.addEventListener("pointermove", acompanharGestoProjeto, { capture: true, passive: true });
document.addEventListener("pointerup", acompanharGestoProjeto, { capture: true, passive: true });
document.addEventListener("pointercancel", function (evento) {
  if (gestoProjeto && evento.pointerId === gestoProjeto.pointerId) {
    gestoProjeto = null;
  }
}, { capture: true, passive: true });

botoesProjetos.forEach(function (botao) {
  botao.addEventListener("pointerdown", function (evento) {
    if (evento.isPrimary === false || evento.button !== 0) {
      return;
    }
    gestoProjeto = {
      botao: botao,
      pointerId: evento.pointerId,
      inicioX: evento.clientX,
      inicioY: evento.clientY,
      arrastouHorizontalmente: false
    };
  }, { passive: true });

  botao.addEventListener("click", function (evento) {
    const arrastou = gestoProjeto && gestoProjeto.botao === botao &&
      gestoProjeto.arrastouHorizontalmente && evento.detail > 0;
    gestoProjeto = null;
    if (arrastou) {
      evento.preventDefault();
      return;
    }

    const janela = document.getElementById(botao.dataset.projeto);
    botao.focus({ preventScroll: true });
    janela.showModal();
  });
});

/* FUNDO DAS JANELAS Fecha apenas quando o mesmo ponteiro começa e termina fora dos limites, sem confundir bordas ou arrastes do conteúdo. */

const janelasProjetos = document.querySelectorAll(".janela-projeto");
janelasProjetos.forEach(function (janela) {
  let ponteiroFora = null;
  let terminouFora = false;

  function estaFora(evento) {
    const limites = janela.getBoundingClientRect();
    return evento.target === janela && (
      evento.clientX < limites.left || evento.clientX > limites.right ||
      evento.clientY < limites.top || evento.clientY > limites.bottom
    );
  }

  janela.addEventListener("pointerdown", function (evento) {
    if (evento.isPrimary === false) {
      return;
    }
    ponteiroFora = evento.button === 0 && estaFora(evento) ? evento.pointerId : null;
    terminouFora = false;
  }, { passive: true });

  janela.addEventListener("pointerup", function (evento) {
    terminouFora = ponteiroFora !== null && evento.pointerId === ponteiroFora && estaFora(evento);
  }, { passive: true });

  function limparGestoFundo() {
    ponteiroFora = null;
    terminouFora = false;
  }

  janela.addEventListener("click", function (evento) {
    const clicouFora = terminouFora && evento.detail > 0 && estaFora(evento);
    limparGestoFundo();
    if (clicouFora) {
      janela.close();
    }
  });
  janela.addEventListener("pointercancel", limparGestoFundo, { passive: true });
  janela.addEventListener("close", limparGestoFundo);
});

/* BOTÕES DAS JANELAS Usa o fechamento nativo, que também mantém o comportamento de Escape e a devolução de foco. */

const botoesFechar = document.querySelectorAll("[data-fechar]");
botoesFechar.forEach(function (botao) {
  botao.addEventListener("click", function () {
    const janela = botao.closest("dialog");
    janela.close();
  });
});

/* ANO DO RODAPÉ Mantém a data da assinatura atualizada automaticamente. */

const campoAno = document.getElementById("ano");
campoAno.textContent = new Date().getFullYear();

/* ENTRADAS AO ROLAR A PÁGINA — SCROLL TRIGGER Observa os blocos data-revelar e inicia sua animação uma vez. Respeita movimento reduzido e foco do teclado. */

const preferenciaMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
const secoesRevelar = document.querySelectorAll("[data-revelar]");

if ("IntersectionObserver" in window && !preferenciaMovimento.matches) {
  const observadorSecoes = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (entrada.isIntersecting) {
        if (
          !preferenciaMovimento.matches &&
          !entrada.target.contains(document.activeElement)
        ) {
          entrada.target.classList.add("entrada-ativa");
        }
        observadorSecoes.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.08 });
  secoesRevelar.forEach(function (secao) {
    observadorSecoes.observe(secao);
  });
}

/* PROGRESSO DA PÁGINA — SCROLL LINKED Liga a barra à posição da página. Limita os valores e atualiza uma vez por quadro. */

const barraProgresso = document.getElementById("barra-progresso");
let progressoAgendado = false;

function atualizarProgresso() {
  const alturaRolavel = document.documentElement.scrollHeight - window.innerHeight;
  const fracao = alturaRolavel > 0 ? window.scrollY / alturaRolavel : 0;
  const progresso = Math.max(0, Math.min(1, fracao));

  barraProgresso.style.transform = "scaleX(" + progresso + ")";

  progressoAgendado = false;
}

window.addEventListener("scroll", function () {
  if (!progressoAgendado) {
    progressoAgendado = true;
    window.requestAnimationFrame(atualizarProgresso);
  }
}, { passive: true });

window.addEventListener("resize", atualizarProgresso);
window.addEventListener("load", atualizarProgresso);
window.addEventListener("pageshow", atualizarProgresso);

atualizarProgresso();

/* LISTA HORIZONTAL: ELEMENTOS Reúne o trilho, os controles, os indicadores e as colunas usadas na navegação dos projetos. */

const trilhoProjetos = document.getElementById("lista-projetos");
const botaoAnterior = document.getElementById("projetos-anterior");
const botaoProximo = document.getElementById("projetos-proximo");
const controlesProjetos = document.getElementById("controles-projetos");
const colunasProjetos = trilhoProjetos.querySelectorAll(".projeto-coluna");
const barraProjetos = document.getElementById("barra-projetos");
const posicaoProjetos = document.getElementById("posicao-projetos");
let indiceProjetoAtual = -1;

controlesProjetos.hidden = false;

/* LISTA HORIZONTAL: ESTADO E DESTAQUE Atualiza limites, barra e card em destaque. O contador só muda quando necessário; aria- disabled preserva o foco. */

function atualizarBotoesProjetos() {
  const limite = Math.max(0, trilhoProjetos.scrollWidth - trilhoProjetos.clientWidth);
  botaoAnterior.setAttribute("aria-disabled", String(trilhoProjetos.scrollLeft <= 1));
  botaoProximo.setAttribute(
    "aria-disabled",
    String(trilhoProjetos.scrollLeft >= limite - 1)
  );
  const fracao = limite > 0
    ? Math.max(0, Math.min(1, trilhoProjetos.scrollLeft / limite))
    : 0;
  barraProjetos.style.transform = "scaleX(" + fracao + ")";
  const indice = Math.round(fracao * (colunasProjetos.length - 1));

  if (indice !== indiceProjetoAtual) {
    colunasProjetos.forEach(function (coluna, numero) {
      if (numero === indice) {
        coluna.classList.add("projeto-em-foco");
      } else {
        coluna.classList.remove("projeto-em-foco");
      }
    });
    posicaoProjetos.textContent = "Projeto " + (indice + 1) + " de " + colunasProjetos.length;
    indiceProjetoAtual = indice;
  }
}

/* LISTA HORIZONTAL: BOTÕES E TECLADO Avança ou volta a largura de um card. As setas funcionam quando a própria lista recebe foco. */

function moverProjetos(direcao) {
  const botaoDirecao = direcao < 0 ? botaoAnterior : botaoProximo;
  if (botaoDirecao.getAttribute("aria-disabled") === "true") {
    return;
  }

  const primeiroProjeto = trilhoProjetos.querySelector(".projeto-coluna");
  const larguraProjeto = primeiroProjeto.getBoundingClientRect().width;
  const espacamento = parseFloat(window.getComputedStyle(trilhoProjetos).columnGap) || 0;
  const limite = Math.max(0, trilhoProjetos.scrollWidth - trilhoProjetos.clientWidth);
  const destino = Math.max(
    0,
    Math.min(
      limite,
      trilhoProjetos.scrollLeft + direcao * (larguraProjeto + espacamento)
    )
  );
  trilhoProjetos.scrollTo({
    left: destino,
    behavior: preferenciaMovimento.matches ? "auto" : "smooth"
  });
}

botaoAnterior.addEventListener("click", function () {
  moverProjetos(-1);
});

botaoProximo.addEventListener("click", function () {
  moverProjetos(1);
});

trilhoProjetos.addEventListener("keydown", function (evento) {
  if (evento.target !== trilhoProjetos) {
    return;
  }
  if (evento.key === "ArrowRight" || evento.key === "ArrowLeft") {
    evento.preventDefault();
    moverProjetos(evento.key === "ArrowRight" ? 1 : -1);
  }
});

/* LISTA HORIZONTAL: RODA DO MOUSE Converte o gesto vertical em movimento lateral. Preserva atalhos e gestos horizontais; libera a página nas extremidades. */

trilhoProjetos.addEventListener("wheel", function (evento) {
  if (
    evento.defaultPrevented ||
    !evento.cancelable ||
    evento.ctrlKey ||
    evento.metaKey ||
    evento.altKey ||
    evento.shiftKey
  ) {
    return;
  }
  if (Math.abs(evento.deltaX) >= Math.abs(evento.deltaY)) {
    return;
  }
  const limite = Math.max(0, trilhoProjetos.scrollWidth - trilhoProjetos.clientWidth);
  const posicao = Math.max(0, Math.min(limite, trilhoProjetos.scrollLeft));

  let deslocamento = evento.deltaY;
  if (evento.deltaMode === 1) {
    const alturaLinha = parseFloat(window.getComputedStyle(trilhoProjetos).lineHeight) || 16;
    deslocamento = deslocamento * alturaLinha;
  } else if (evento.deltaMode === 2) {
    deslocamento = deslocamento * trilhoProjetos.clientWidth;
  }

  const intensidade = preferenciaMovimento.matches ? 1 : 1.4;
  deslocamento = deslocamento * intensidade;
  if (
    limite <= 1 ||
    (deslocamento > 0 && posicao >= limite - 1) ||
    (deslocamento < 0 && posicao <= 1)
  ) {
    return;
  }
  const destino = Math.max(0, Math.min(limite, posicao + deslocamento));

  evento.preventDefault();
  trilhoProjetos.scrollTo({ left: destino, behavior: "auto" });
  atualizarBotoesProjetos();
}, { passive: false });

/* ATUALIZAÇÃO DOS LIMITES Sincroniza os controles ao deslizar, redimensionar a janela ou terminar o carregamento. */

trilhoProjetos.addEventListener("scroll", atualizarBotoesProjetos, { passive: true });
window.addEventListener("resize", atualizarBotoesProjetos);
window.addEventListener("load", atualizarBotoesProjetos);
atualizarBotoesProjetos();
