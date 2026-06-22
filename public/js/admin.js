document.addEventListener("DOMContentLoaded", () => {
  configurarFormulario();
  carregarTabelaPocoes();
});

function configurarFormulario() {
  const formulario = document.getElementById("formulario-pocao");
  const campoImagem = document.getElementById("campo-imagem");
  const previaImagem = document.getElementById("previa-imagem");

  campoImagem.addEventListener("input", () => {
    const url = campoImagem.value.trim();
    if (url) {
      previaImagem.innerHTML = `<img src="${url}" alt="Pré-visualização da poção" onerror="this.parentElement.innerHTML='Não foi possível carregar esta imagem'">`;
    } else {
      previaImagem.textContent = "A imagem aparece aqui";
    }
  });

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    await cadastrarPocao(formulario);
  });
}

async function cadastrarPocao(formulario) {
  const botaoSalvar = document.getElementById("botao-salvar");
  const mensagem = document.getElementById("mensagem-formulario");

  const dados = {
    nome: document.getElementById("campo-nome").value.trim(),
    descricao: document.getElementById("campo-descricao").value.trim(),
    imagem: document.getElementById("campo-imagem").value.trim(),
    preco: document.getElementById("campo-preco").value,
  };

  if (!dados.nome || !dados.descricao || !dados.imagem || dados.preco === "") {
    exibirMensagem(mensagem, "Preencha todos os campos antes de cadastrar.", "erro");
    return;
  }

  botaoSalvar.disabled = true;
  botaoSalvar.textContent = "Cadastrando…";

  try {
    const resposta = await fetch("/api/pocoes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    const corpo = await resposta.json();

    if (!resposta.ok) {
      throw new Error(corpo.erro || "Não foi possível cadastrar a poção.");
    }

    exibirMensagem(mensagem, `"${dados.nome}" foi cadastrada com sucesso.`, "sucesso");
    formulario.reset();
    document.getElementById("previa-imagem").textContent = "A imagem aparece aqui";
    await carregarTabelaPocoes();
  } catch (erro) {
    console.error(erro);
    exibirMensagem(mensagem, erro.message, "erro");
  } finally {
    botaoSalvar.disabled = false;
    botaoSalvar.textContent = "Cadastrar poção";
  }
}

function exibirMensagem(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = `mensagem-formulario visivel ${tipo}`;
}

async function carregarTabelaPocoes() {
  const corpoTabela = document.getElementById("corpo-tabela-pocoes");
  const contador = document.getElementById("contador-pocoes");

  corpoTabela.innerHTML = `
    <tr class="carregando-tabela"><td colspan="5">Carregando poções cadastradas…</td></tr>`;

  try {
    const resposta = await fetch("/api/pocoes");
    if (!resposta.ok) throw new Error("Erro ao buscar poções.");

    const pocoes = await resposta.json();
    renderizarTabela(pocoes, corpoTabela, contador);
  } catch (erro) {
    console.error(erro);
    corpoTabela.innerHTML = `
      <tr class="tabela-vazia"><td colspan="5">Não foi possível carregar as poções. Verifique o Web Service.</td></tr>`;
    contador.textContent = "";
  }
}

function renderizarTabela(pocoes, corpoTabela, contador) {
  contador.textContent = `${pocoes.length} cadastrada${pocoes.length === 1 ? "" : "s"}`;

  if (pocoes.length === 0) {
    corpoTabela.innerHTML = `
      <tr class="tabela-vazia"><td colspan="5">Nenhuma poção cadastrada ainda. Use o formulário ao lado para começar.</td></tr>`;
    return;
  }

  corpoTabela.innerHTML = pocoes.map(criarLinhaTabela).join("");

  corpoTabela.querySelectorAll(".botao-remover").forEach((botao) => {
    botao.addEventListener("click", () => removerPocao(botao));
  });
}

function criarLinhaTabela(pocao) {
  const nome = escaparHTML(pocao.nome);
  const descricao = escaparHTML(pocao.descricao);
  const preco = Number(pocao.preco).toLocaleString("pt-BR");

  return `
    <tr data-linha-id="${pocao.id}">
      <td><img class="col-imagem-tabela" src="${pocao.imagem}" alt="${nome}" onerror="this.src='/images/frasco-padrao.svg'"></td>
      <td>${nome}</td>
      <td class="col-descricao">${descricao}</td>
      <td class="col-preco">${preco} moedas</td>
      <td>
        <button type="button" class="botao-remover" data-id="${pocao.id}" data-nome="${nome}">
          Remover
        </button>
      </td>
    </tr>`;
}

async function removerPocao(botao) {
  const id = botao.getAttribute("data-id");
  const nome = botao.getAttribute("data-nome");

  const confirmou = window.confirm(`Remover "${nome}" do catálogo? Essa ação não pode ser desfeita.`);
  if (!confirmou) return;

  botao.disabled = true;
  botao.textContent = "Removendo…";

  try {
    const resposta = await fetch(`/api/pocoes/${id}`, { method: "DELETE" });
    if (!resposta.ok) {
      const corpo = await resposta.json().catch(() => ({}));
      throw new Error(corpo.erro || "Não foi possível remover a poção.");
    }

    const linha = botao.closest("tr");
    linha.remove();

    const corpoTabela = document.getElementById("corpo-tabela-pocoes");
    const contador = document.getElementById("contador-pocoes");
    const restantes = corpoTabela.querySelectorAll("tr[data-linha-id]").length;
    contador.textContent = `${restantes} cadastrada${restantes === 1 ? "" : "s"}`;

    if (restantes === 0) {
      corpoTabela.innerHTML = `
        <tr class="tabela-vazia"><td colspan="5">Nenhuma poção cadastrada ainda. Use o formulário ao lado para começar.</td></tr>`;
    }
  } catch (erro) {
    console.error(erro);
    window.alert(erro.message);
    botao.disabled = false;
    botao.textContent = "Remover";
  }
}

function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}
