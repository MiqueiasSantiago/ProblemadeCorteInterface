// =====================
// DADOS
// =====================
let projetos = JSON.parse(localStorage.getItem("projetos")) || [];
let projetoAtual = null;
let indiceProjetoAtual = null;
let indicePecaEditando = null;

// =====================
// INDEX.HTML
// =====================
function salvarLocal() {
  localStorage.setItem("projetos", JSON.stringify(projetos));
}

function abrirCriacao() {
  document.getElementById("criarProjetoBox").style.display = "block";
}

function fecharCriacao() {
  document.getElementById("criarProjetoBox").style.display = "none";
  document.getElementById("nomeProjetoInput").value = "";
}

function confirmarCriacao() {
  const nome = document.getElementById("nomeProjetoInput").value.trim();
  if (!nome) {
    alert("Informe o nome do projeto.");
    return;
  }

  projetos.push({
    nome,
    algoritmo: "",
    tipoCorte: "",
    placaL: "",
    placaC: "",
    pecas: []
  });

  salvarLocal();
  fecharCriacao();
  listarProjetos();
}

function listarProjetos() {
  const lista = document.getElementById("listaProjetos");
  if (!lista) return;

  lista.innerHTML = "";

  projetos.forEach((p, i) => {
    const div = document.createElement("div");
    div.className = "projeto";

    div.innerHTML = `
      <strong>${p.nome}</strong>
      <div>
        <button onclick="editarProjeto(${i})">Editar</button>
        <button onclick="rodarProjeto(${i})">Rodar</button>
        <button onclick="abrirExclusao(${i})">Excluir</button>
      </div>
    `;

    lista.appendChild(div);
  });
}

function editarProjeto(i) {
  localStorage.setItem("projetoEditando", i);
  window.location.href = "config.html";
}

function rodarProjeto(i) {
  const p = projetos[i];
  if (!p.algoritmo || !p.tipoCorte || !p.placaL || !p.placaC || p.pecas.length === 0) {
    alert("Projeto incompleto. Preencha todas as configurações e peças.");
    return;
  }
  localStorage.setItem("projetoRodando", i);
  window.location.href = "resultado.html";
}

// =====================
// EXCLUSÃO
// =====================
let indiceExcluir = null;

function abrirExclusao(i) {
  indiceExcluir = i;
  document.getElementById("textoExclusao").innerText =
    `Deseja realmente excluir o projeto "${projetos[i].nome}"?`;
  document.getElementById("confirmarExclusaoBox").style.display = "block";
}

function cancelarExclusao() {
  indiceExcluir = null;
  document.getElementById("confirmarExclusaoBox").style.display = "none";
}

function confirmarExclusao() {
  projetos.splice(indiceExcluir, 1);
  salvarLocal();
  cancelarExclusao();
  listarProjetos();
}

// =====================
// CONFIG.HTML
// =====================
function carregarProjeto() {
  indiceProjetoAtual = localStorage.getItem("projetoEditando");
  if (indiceProjetoAtual === null) return;

  projetoAtual = projetos[indiceProjetoAtual];

  document.getElementById("algoritmo").value = projetoAtual.algoritmo;
  document.getElementById("tipoCorte").value = projetoAtual.tipoCorte;
  document.getElementById("placaL").value = projetoAtual.placaL;
  document.getElementById("placaC").value = projetoAtual.placaC;

  listarPecas();
}

function irParaPecas() {
  projetoAtual.algoritmo = document.getElementById("algoritmo").value;
  projetoAtual.tipoCorte = document.getElementById("tipoCorte").value;
  projetoAtual.placaL = document.getElementById("placaL").value;
  projetoAtual.placaC = document.getElementById("placaC").value;

  document.getElementById("etapaConfig").style.display = "none";
  document.getElementById("etapaPecas").style.display = "block";
}

function salvarProjeto() {
  salvarLocal();
  window.location.href = "index.html";
}

function cancelarEdicao() {
  window.location.href = "index.html";
}

// =====================
// PEÇAS
// =====================
function listarPecas() {
  const ul = document.getElementById("listaPecas");
  ul.innerHTML = "";

  projetoAtual.pecas.forEach((p, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${p.l} x ${p.c} (Qtd: ${p.q})
      <div>
        <button onclick="editarPeca(${i})">Editar</button>
        <button onclick="removerPeca(${i})">Remover</button>
      </div>
    `;
    ul.appendChild(li);
  });
}

function salvarOuAtualizarPeca() {
  const l = document.getElementById("largura").value;
  const c = document.getElementById("comprimento").value;
  const q = document.getElementById("quantidade").value;

  if (!l || !c || !q) {
    alert("Preencha todos os campos da peça.");
    return;
  }

  if (indicePecaEditando === null) {
    projetoAtual.pecas.push({ l, c, q });
  } else {
    projetoAtual.pecas[indicePecaEditando] = { l, c, q };
    indicePecaEditando = null;
    document.getElementById("btnSalvarPeca").innerText = "Adicionar Peça";
  }

  limparCamposPeca();
  listarPecas();
}

function editarPeca(i) {
  const p = projetoAtual.pecas[i];
  document.getElementById("largura").value = p.l;
  document.getElementById("comprimento").value = p.c;
  document.getElementById("quantidade").value = p.q;
  indicePecaEditando = i;
  document.getElementById("btnSalvarPeca").innerText = "Atualizar Peça";
}

function removerPeca(i) {
  projetoAtual.pecas.splice(i, 1);
  listarPecas();
}

function limparCamposPeca() {
  document.getElementById("largura").value = "";
  document.getElementById("comprimento").value = "";
  document.getElementById("quantidade").value = "";
}

// =====================
// RESULTADO - ENTRADA.TXT
// =====================
function gerarEntrada() {
  const i = localStorage.getItem("projetoRodando");
  const p = projetos[i];

  let totalPecas = 0;
  p.pecas.forEach(peca => totalPecas += Number(peca.q));

  let texto = `${totalPecas}\n`;
  texto += `${p.placaL} ${p.placaC}\n`;

  p.pecas.forEach(peca => {
    for (let j = 0; j < peca.q; j++) {
      texto += `${peca.l} ${peca.c}\n`;
    }
  });

  document.getElementById("preview").innerText = texto;
}

function voltar() {
  window.location.href = "index.html";
}

// =====================
// RESULTADO - SAIDA.TXT
// =====================
function processarSaida() {
  const texto = document.getElementById("saidaTxt").value.trim();
  if (!texto) {
    alert("Cole o conteúdo do saida.txt");
    return;
  }

  const linhas = texto.split("\n").map(l => l.trim());
  const totalInformado = parseInt(linhas[0]);
  const [placaL, placaC] = linhas[1].split(" ").map(Number);

  const pecas = [];
  for (let i = 2; i < linhas.length; i++) {
    const [l, c] = linhas[i].split(" ").map(Number);
    pecas.push({ l, c });
  }

  if (totalInformado !== pecas.length) {
    alert(
      `Atenção: o arquivo informa ${totalInformado} peças, ` +
      `mas foram encontradas ${pecas.length}.`
    );
  }

  desenharResultado(placaL, placaC, pecas);
}

// =====================
// DESENHO + VALIDAÇÃO + ANIMAÇÃO
// =====================
function desenharResultado(placaL, placaC, pecas) {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const escalaX = canvas.width / placaL;
  const escalaY = canvas.height / placaC;

  ctx.strokeStyle = "#000";
  ctx.strokeRect(0, 0, placaL * escalaX, placaC * escalaY);

  let cursorX = 0;
  let cursorY = 0;
  let alturaLinha = 0;
  let index = 0;

  function desenharProxima() {
    if (index >= pecas.length) return;

    const p = pecas[index];

    if (cursorX + p.l > placaL) {
      cursorX = 0;
      cursorY += alturaLinha;
      alturaLinha = 0;
    }

    const fora = cursorY + p.c > placaC;

    const x = cursorX * escalaX;
    const y = canvas.height - (cursorY + p.c) * escalaY;

    ctx.fillStyle = fora ? "rgba(244,67,54,0.6)" : "#90caf9";
    ctx.fillRect(x, y, p.l * escalaX, p.c * escalaY);

    ctx.strokeStyle = fora ? "#b71c1c" : "#1f3a4d";
    ctx.strokeRect(x, y, p.l * escalaX, p.c * escalaY);

    ctx.fillStyle = "#000";
    ctx.font = "10px Arial";
    ctx.fillText(`${index + 1}: ${p.l}x${p.c}`, x + 4, y + 14);

    cursorX += p.l;
    alturaLinha = Math.max(alturaLinha, p.c);

    index++;
    setTimeout(desenharProxima, 300);
  }

  desenharProxima();
}

// =====================
// INIT
// =====================
document.addEventListener("DOMContentLoaded", () => {
  listarProjetos();
  carregarProjeto();
});
