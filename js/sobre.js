"use strict";

/* MENU MÓVEL Seleciona apenas os elementos desta página e sincroniza o estado visual com aria-expanded. */

const botaoMenu = document.getElementById("menu-botao-sobre");
const menu = document.getElementById("menu-sobre");

document.documentElement.classList.add("js");

function fecharMenu() {
  menu.classList.remove("aberto");
  botaoMenu.setAttribute("aria-expanded", "false");
}

botaoMenu.addEventListener("click", function () {
  const estaAberto = menu.classList.toggle("aberto");
  botaoMenu.setAttribute("aria-expanded", String(estaAberto));
});

/* FECHAMENTO DO MENU Recolhe a navegação ao escolher um link ou pressionar Escape e preserva o foco do teclado. */

menu.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", fecharMenu);
});

document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && menu.classList.contains("aberto")) {
    fecharMenu();
    botaoMenu.focus();
  }
});

/* ANO DO RODAPÉ Atualiza o campo próprio desta página sem carregar o JavaScript específico do portfólio. */

document.getElementById("ano-sobre").textContent = new Date().getFullYear();

/* ABAS PESSOAIS Mostra uma categoria por vez e mantém a área de cinema dentro do painel Filmes. */

const listaDeAbas = document.getElementById("interesses-abas");
const abas = Array.from(listaDeAbas.querySelectorAll("[role='tab']"));

function selecionarAba(aba, moverFoco) {
  abas.forEach(function (item) {
    const selecionada = item === aba;
    item.setAttribute("aria-selected", String(selecionada));
    item.tabIndex = selecionada ? 0 : -1;
    document.getElementById(item.getAttribute("aria-controls")).hidden = !selecionada;
  });
  if (moverFoco) {
    aba.focus();
  }
  window.requestAnimationFrame(function () {
    window.dispatchEvent(new Event("resize"));
  });
}

/* TECLADO DAS ABAS As setas trocam de categoria; Home e End levam à primeira ou à última aba. */

abas.forEach(function (aba, indice) {
  aba.addEventListener("click", function () {
    selecionarAba(aba, false);
  });
  aba.addEventListener("keydown", function (evento) {
    if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) {
      return;
    }
    let destino = indice;
    if (evento.key === "ArrowRight") {
      destino = (indice + 1) % abas.length;
    } else if (evento.key === "ArrowLeft") {
      destino = (indice - 1 + abas.length) % abas.length;
    } else if (evento.key === "Home") {
      destino = 0;
    } else if (evento.key === "End") {
      destino = abas.length - 1;
    } else {
      return;
    }
    evento.preventDefault();
    selecionarAba(abas[destino], true);
  });
});

/* LINKS DIRETOS Abre a categoria correspondente quando o endereço aponta para um painel ou para um conteúdo dentro dele. */

function abrirAbaDoEndereco() {
  const destino = document.getElementById(window.location.hash.slice(1));
  const painel = destino ? destino.closest(".interesse-painel") : null;
  const aba = painel ? abas.find(function (item) { return item.getAttribute("aria-controls") === painel.id; }) : null;
  if (aba) {
    selecionarAba(aba, false);
    return true;
  }
  return false;
}

listaDeAbas.hidden = false;
if (!abrirAbaDoEndereco()) {
  selecionarAba(abas[0], false);
}
window.addEventListener("hashchange", abrirAbaDoEndereco);
