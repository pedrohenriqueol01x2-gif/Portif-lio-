/* EFEITOS CONTÍNUOS Prepara as linhas luminosas e a faixa de ferramentas sem atualizar o documento a cada quadro. */

(() => {
  "use strict";

  const raiz = document.documentElement;
  if (raiz.classList.contains("efeitos-prontos")) return;

  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coresForcadas = window.matchMedia("(forced-colors: active)");
  const alvos = [];
  const faixas = [];
  const preferenciasEstaticas = () => reduzir.matches || coresForcadas.matches;

  /* PERCURSO DAS LUZES Copia o desenho inteiro de cada divisor e normaliza seu comprimento para as três cores. */

  document.querySelectorAll(".linha-angular").forEach((svg) => {
    const caminho = svg.querySelector("path");
    if (!caminho || svg.classList.contains("linha-em-movimento")) return;

    ["primaria", "secundaria", "terciaria"].forEach((cor) => {
      const luz = document.createElementNS("http://www.w3.org/2000/svg", "path");
      luz.setAttribute("d", caminho.getAttribute("d"));
      luz.setAttribute("pathLength", "1000");
      luz.setAttribute("class", `linha-led linha-led-${cor}`);
      luz.setAttribute("aria-hidden", "true");
      svg.appendChild(luz);
    });

    svg.classList.add("linha-em-movimento");
    alvos.push(svg);
  });

  /* LISTA SEMÂNTICA Mantém os oito itens originais e retira as cópias de toda navegação ou leitura assistida. */

  document.querySelectorAll(".tecnologias-janela").forEach((janela) => {
    const lista = janela.querySelector(".tecnologias-lista");
    if (!lista || janela.querySelector(".tecnologias-faixa")) return;

    const faixa = document.createElement("div");
    faixa.className = "tecnologias-faixa";
    janela.insertBefore(faixa, lista);
    faixa.appendChild(lista);
    janela.setAttribute("tabindex", "0");
    if (!janela.hasAttribute("role")) janela.setAttribute("role", "region");
    if (!janela.hasAttribute("aria-labelledby") && document.getElementById("titulo-base")) {
      janela.setAttribute("aria-labelledby", "titulo-base");
    }

    const copias = [];
    let quadro = 0;
    let retorno = 0;
    let tocando = false;
    let arrasto = null;
    let arrastou = false;
    let toque = null;
    let bloquearCliqueToque = false;
    let liberarToque = 0;

    const criarCopia = () => {
      const copia = lista.cloneNode(true);
      copia.classList.add("tecnologias-copia");
      copia.setAttribute("aria-hidden", "true");
      copia.setAttribute("inert", "");
      copia.removeAttribute("id");
      copia.removeAttribute("aria-labelledby");
      copia.querySelectorAll("[id]").forEach((elemento) => elemento.removeAttribute("id"));
      copia.querySelectorAll("a, button, input, select, textarea, [tabindex]").forEach((elemento) => {
        elemento.setAttribute("tabindex", "-1");
      });
      faixa.appendChild(copia);
      copias.push(copia);
    };

    const medir = () => {
      quadro = 0;
      if (preferenciasEstaticas()) {
        janela.classList.remove("tecnologias-movimento", "tecnologias-em-uso");
        janela.scrollLeft = 0;
        return;
      }

      janela.classList.add("tecnologias-movimento");
      const largura = lista.getBoundingClientRect().width;
      const intervalo = parseFloat(window.getComputedStyle(faixa).columnGap) || 32;
      const distancia = largura + intervalo;
      if (!largura || !janela.clientWidth) {
        janela.classList.remove("tecnologias-movimento");
        return;
      }

      faixa.style.setProperty("--tecnologias-distancia", `${distancia}px`);
      faixa.style.setProperty("--tecnologias-duracao", `${Math.max(20, distancia / 32)}s`);
      const quantidade = Math.max(1, Math.ceil((janela.clientWidth + intervalo) / distancia));
      while (copias.length < quantidade) criarCopia();
      while (copias.length > quantidade) copias.pop().remove();
    };

    const agendarMedida = () => {
      if (!quadro) quadro = window.requestAnimationFrame(medir);
    };

    const retomar = () => {
      window.clearTimeout(retorno);
      if (tocando || janela.contains(document.activeElement)) return;
      janela.scrollLeft = 0;
      janela.classList.remove("tecnologias-em-uso");
    };

    const adiarRetorno = () => {
      window.clearTimeout(retorno);
      retorno = window.setTimeout(retomar, 3500);
    };

    const iniciarUso = () => {
      if (preferenciasEstaticas()) return;
      window.clearTimeout(retorno);
      if (janela.classList.contains("tecnologias-em-uso")) return;
      const margem = parseFloat(window.getComputedStyle(janela).paddingLeft) || 0;
      const posicao = janela.scrollLeft + janela.getBoundingClientRect().left + margem - faixa.getBoundingClientRect().left;
      janela.classList.add("tecnologias-em-uso");
      janela.scrollLeft = Math.max(0, posicao);
    };

    const mostrarFoco = (elemento) => {
      if (elemento === janela || !lista.contains(elemento)) return;
      const limite = janela.getBoundingClientRect();
      const item = elemento.getBoundingClientRect();
      if (item.left < limite.left + 8) janela.scrollLeft -= limite.left + 8 - item.left;
      if (item.right > limite.right - 8) janela.scrollLeft += item.right - limite.right + 8;
    };

    janela.addEventListener("focusin", (evento) => {
      iniciarUso();
      mostrarFoco(evento.target);
    });

    janela.addEventListener("focusout", (evento) => {
      if (!janela.contains(evento.relatedTarget)) retorno = window.setTimeout(retomar, 0);
    });

    /* INTERAÇÃO DIRETA Oferece rolagem nativa no toque, arrasto com mouse e atalhos quando a janela recebe o foco. */

    janela.addEventListener("pointerdown", (evento) => {
      if (evento.button !== 0) return;
      iniciarUso();
      arrastou = false;
      arrasto = null;
      toque = null;
      tocando = false;
      bloquearCliqueToque = false;
      window.clearTimeout(liberarToque);
      if (evento.pointerType !== "mouse") {
        tocando = true;
        toque = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, moveu: false };
        return;
      }
      arrasto = { id: evento.pointerId, inicio: evento.clientX, rolagem: janela.scrollLeft };
    });

    janela.addEventListener("pointermove", (evento) => {
      if (toque && toque.id === evento.pointerId) {
        if (Math.abs(evento.clientX - toque.x) > 8 || Math.abs(evento.clientY - toque.y) > 8) toque.moveu = true;
        return;
      }
      if (!arrasto || arrasto.id !== evento.pointerId) return;
      const deslocamento = evento.clientX - arrasto.inicio;
      if (Math.abs(deslocamento) < 6 && !arrastou) return;
      arrastou = true;
      if (janela.setPointerCapture && !janela.hasPointerCapture(evento.pointerId)) {
        janela.setPointerCapture(evento.pointerId);
      }
      janela.scrollLeft = arrasto.rolagem - deslocamento;
      evento.preventDefault();
    });

    const terminarArrasto = (evento) => {
      if (toque) {
        bloquearCliqueToque = toque.moveu || evento.type !== "pointerup";
        toque = null;
        if (bloquearCliqueToque) liberarToque = window.setTimeout(() => { bloquearCliqueToque = false; }, 500);
      }
      tocando = false;
      arrasto = null;
      if (arrastou) window.setTimeout(() => { arrastou = false; }, 0);
      if (!janela.contains(document.activeElement)) adiarRetorno();
    };

    janela.addEventListener("pointerup", terminarArrasto);
    janela.addEventListener("pointercancel", terminarArrasto);
    janela.addEventListener("lostpointercapture", terminarArrasto);
    janela.addEventListener("pointerleave", (evento) => {
      if (evento.pointerType !== "mouse") return;
      if (arrasto && !arrastou) arrasto = null;
      if (!arrasto && !tocando) retomar();
    });
    janela.addEventListener("dragstart", (evento) => evento.preventDefault());

    /* CLIQUE NAS REPETIÇÕES Encaminha o toque na cópia visual ao link original, preservando uma única lista acessível. */

    janela.addEventListener("click", (evento) => {
      if ((arrastou || bloquearCliqueToque) && evento.detail !== 0) {
        evento.preventDefault();
        arrastou = false;
        return;
      }
      if (evento.defaultPrevented || !(evento.detail > 0) || preferenciasEstaticas() || lista.contains(evento.target)) return;

      const originais = lista.querySelectorAll("a[href]");
      for (const copia of copias) {
        const links = copia.querySelectorAll("a[href]");
        for (let indice = 0; indice < links.length; indice += 1) {
          const area = links[indice].getBoundingClientRect();
          const acertou = area.width > 0 && area.height > 0 &&
            evento.clientX >= area.left && evento.clientX <= area.right &&
            evento.clientY >= area.top && evento.clientY <= area.bottom;
          if (!acertou || !originais[indice]) continue;
          evento.preventDefault();
          const original = originais[indice];
          original.focus({ preventScroll: true });
          mostrarFoco(original);
          original.click();
          return;
        }
      }
    }, true);
    janela.addEventListener("scroll", () => {
      if (janela.classList.contains("tecnologias-em-uso") && !tocando) adiarRetorno();
    }, { passive: true });

    janela.addEventListener("keydown", (evento) => {
      if (evento.target !== janela || preferenciasEstaticas()) return;
      if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
      const passo = Math.max(160, janela.clientWidth * .65);
      const fim = Math.max(0, lista.getBoundingClientRect().width - janela.clientWidth + 16);
      const destinos = {
        ArrowLeft: Math.max(0, janela.scrollLeft - passo),
        ArrowRight: Math.min(fim, janela.scrollLeft + passo),
        Home: 0,
        End: fim
      };
      if (!(evento.key in destinos)) return;
      iniciarUso();
      janela.scrollLeft = destinos[evento.key];
      evento.preventDefault();
    });

    if ("ResizeObserver" in window) {
      const observador = new window.ResizeObserver(agendarMedida);
      observador.observe(janela);
      observador.observe(lista);
    }
    window.addEventListener("resize", agendarMedida, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(agendarMedida);
    lista.querySelectorAll("img").forEach((imagem) => imagem.addEventListener("load", agendarMedida, { once: true }));

    medir();
    faixas.push({ medir: agendarMedida, retomar });
    alvos.push(janela);
  });

  /* PAUSA DO VISITANTE Reúne o controle do rodapé, a visibilidade da aba e as preferências de acessibilidade. */

  const rodape = document.querySelector(".rodape-acoes") || document.querySelector(".rodape-linha");
  let controle;
  if (rodape && alvos.length) {
    controle = document.createElement("button");
    controle.type = "button";
    controle.className = "link-simples controle-efeitos";
    controle.textContent = "Pausar efeitos";
    controle.addEventListener("click", () => {
      const pausado = raiz.classList.toggle("efeitos-pausados");
      controle.textContent = pausado ? "Retomar efeitos" : "Pausar efeitos";
    });
    rodape.appendChild(controle);
  }

  const atualizarPreferencias = () => {
    if (controle) controle.hidden = preferenciasEstaticas();
    faixas.forEach((faixa) => faixa.medir());
  };

  [reduzir, coresForcadas].forEach((consulta) => {
    if (consulta.addEventListener) consulta.addEventListener("change", atualizarPreferencias);
    else if (consulta.addListener) consulta.addListener(atualizarPreferencias);
  });

  const atualizarVisibilidade = () => {
    raiz.classList.toggle("efeitos-documento-oculto", document.hidden);
  };
  document.addEventListener("visibilitychange", atualizarVisibilidade);

  if ("IntersectionObserver" in window) {
    const observador = new window.IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => entrada.target.classList.toggle("efeito-fora-da-tela", !entrada.isIntersecting));
    }, { rootMargin: "0px" });
    alvos.forEach((alvo) => {
      alvo.classList.add("efeito-fora-da-tela");
      observador.observe(alvo);
    });
  }

  atualizarPreferencias();
  atualizarVisibilidade();
  raiz.classList.add("efeitos-prontos");
})();
