let etapas = [];
let pontos = 0;
let totalEtapas = 0;
let tempoInicial = 60;
let tempoRestante = tempoInicial;
let timerId = null;

let descricaoSelecionada = null;

const audioCtx =
  typeof AudioContext !== "undefined" ? new AudioContext() : null;

function beep({ freq = 880, type = "sine", dur = 0.12, gain = 0.06 }) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g).connect(audioCtx.destination);
  osc.start();
  setTimeout(() => {
    osc.stop();
  }, dur * 1000);
}

function soundOK() {
  beep({ freq: 880, type: "triangle", dur: 0.1, gain: 0.07 });
}

function soundFail() {
  beep({ freq: 200, type: "square", dur: 0.16, gain: 0.08 });
}

function soundTick() {
  beep({ freq: 1200, type: "sine", dur: 0.06, gain: 0.04 });
}

document.addEventListener("DOMContentLoaded", () => {
  carregarJogo();

  qs("#btn-iniciar").addEventListener("click", iniciarJogo);
  qs("#btn-jogar-novamente").addEventListener("click", iniciarJogo);
  qs("#btn-reiniciar-meio").addEventListener("click", iniciarJogo);

  const contrasteBtn = qs("#btn-contraste");
  contrasteBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("high-contrast");
    contrasteBtn.setAttribute("aria-pressed", String(active));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDescricaoSelecionada(null);
    }
  });
});

function qs(sel) {
  return document.querySelector(sel);
}

async function carregarJogo() {
  const res = await fetch("jogo.json");
  const dados = await res.json();
  document.title = dados.titulo;
  etapas = dados.etapas;
  tempoInicial = dados.etapas.length * 15;
  totalEtapas = etapas.length;

  qs("#titulo-jogo").textContent = dados.titulo;
  qs("#titulo-inicial").textContent = dados.titulo;
}

function iniciarJogo() {
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  qs("#tela-inicial").classList.add("escondido");
  qs("#tela-final").classList.add("escondido");
  qs("#tela-jogo").classList.remove("escondido");

  pontos = 0;
  tempoRestante = tempoInicial;
  qs("#pontos").textContent = pontos;
  qs("#tempo-restante").textContent = tempoRestante;

  montarAlvos();
  montarOpcoes();

  clearInterval(timerId);
  timerId = setInterval(() => {
    tempoRestante--;
    qs("#tempo-restante").textContent = tempoRestante;
    if (tempoRestante <= 10 && tempoRestante > 0) soundTick();
    if (tempoRestante <= 0) {
      clearInterval(timerId);
      finalizarJogo();
    }
  }, 1000);
}

function montarAlvos() {
  const cont = qs("#alvos");
  cont.innerHTML = "";
  etapas.forEach((etapa, idx) => {
    const card = document.createElement("div");
    card.className = "card alvo";
    card.setAttribute("role", "listitem");
    card.setAttribute("tabindex", "0");
    card.dataset.nome = etapa.nome;

    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = etapa.nome;

    const muted = document.createElement("div");
    muted.className = "card-muted";
    muted.textContent = "Solte aqui a descrição correta";

    card.append(title, muted);

    card.addEventListener("dragover", (e) => {
      e.preventDefault();
      card.classList.add("hover");
    });
    card.addEventListener("dragleave", () => card.classList.remove("hover"));
    card.addEventListener("drop", (e) => onDropAlvo(e, card));

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && descricaoSelecionada) {
        tentarAssociar(
          descricaoSelecionada.dataset.nome,
          descricaoSelecionada.textContent,
          card
        );
      }
    });

    cont.appendChild(card);
  });
}

function montarOpcoes() {
  const cont = qs("#opcoes");
  cont.innerHTML = "";

  const embaralhadas = [...etapas].sort(() => Math.random() - 0.5);
  embaralhadas.forEach((etapa) => {
    const card = document.createElement("div");
    card.className = "card opcao";
    card.setAttribute("role", "listitem");
    card.setAttribute("tabindex", "0");
    card.draggable = true;
    card.dataset.nome = etapa.nome;
    card.textContent = etapa.descricao;

    card.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("nome", card.dataset.nome);
      e.dataTransfer.setData("descricao", card.textContent);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        if (descricaoSelecionada === card) {
          setDescricaoSelecionada(null);
        } else {
          setDescricaoSelecionada(card);
        }
      }
    });

    cont.appendChild(card);
  });
}

function setDescricaoSelecionada(card) {
  const prev = descricaoSelecionada;
  if (prev) prev.style.borderColor = "transparent";

  descricaoSelecionada = card;

  if (descricaoSelecionada) {
    descricaoSelecionada.style.borderColor = "var(--primary)";
    descricaoSelecionada.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }
}

function onDropAlvo(e, alvo) {
  e.preventDefault();
  alvo.classList.remove("hover");
  const nome = e.dataTransfer.getData("nome");
  const descricao = e.dataTransfer.getData("descricao");
  tentarAssociar(nome, descricao, alvo);
}

function tentarAssociar(nome, descricao, alvo) {
  if (alvo.classList.contains("locked")) return;

  if (alvo.dataset.nome === nome) {
    alvo.classList.add("locked");
    alvo.innerHTML = `
      <div class="card-title">${alvo.dataset.nome}</div>
      <div>${descricao}</div>
    `;
    pontos++;
    qs("#pontos").textContent = pontos;
    soundOK();

    const lista = qs("#opcoes");
    const match = [...lista.children].find((el) => el.dataset.nome === nome);
    if (match) match.remove();
    if (descricaoSelecionada && descricaoSelecionada.dataset.nome === nome) {
      setDescricaoSelecionada(null);
    }

    if (pontos === totalEtapas) {
      clearInterval(timerId);
      finalizarJogo();
    }
  } else {
    alvo.classList.add("errado");
    soundFail();
    setTimeout(() => alvo.classList.remove("errado"), 280);
  }
}

function finalizarJogo() {
  qs("#tela-jogo").classList.add("escondido");
  qs("#tela-final").classList.remove("escondido");
  qs("#pontuacao-final").textContent = `${pontos} / ${totalEtapas} ${
    tempoRestante > 0 ? `(sobrou ${tempoRestante}s)` : ""
  }`;
}
