document.addEventListener("DOMContentLoaded", () => {
  carregarPocoes();
});

async function carregarPocoes() {
  const grade = document.getElementById("grade-pocoes");
  const contador = document.getElementById("contador-vitrine");

  try {
    const resposta = await fetch("/api/pocoes");

    if (!resposta.ok) {
      throw new Error("O servidor respondeu com um erro ao listar as poções.");
    }

    const pocoes = await resposta.json();
    renderizarPocoes(pocoes, grade, contador);
  } catch (erro) {
    console.error(erro);
    grade.innerHTML = `
      <div class="estado-erro">
        Não foi possível carregar as poções da botica agora.<br>
        Verifique se o Web Service está em execução e recarregue a página.
      </div>`;
    if (contador) contador.textContent = "";
  }
}

function renderizarPocoes(pocoes, grade, contador) {
  if (!pocoes || pocoes.length === 0) {
    grade.innerHTML = `
      <div class="estado-vazio">
        As prateleiras estão vazias por ora. Volte em breve — novas poções
        estão sempre fervilhando no caldeirão.
      </div>`;
    if (contador) contador.textContent = "0 poções disponíveis";
    return;
  }

  grade.innerHTML = pocoes.map(criarCartaoPocao).join("");

  if (contador) {
    contador.textContent = `${pocoes.length} poção${pocoes.length > 1 ? "ões" : ""} disponíve${pocoes.length > 1 ? "is" : "l"}`;
  }
}

function criarCartaoPocao(pocao) {
  const preco = formatarPreco(pocao.preco);
  const imagem = pocao.imagem || "";
  const nome = escaparHTML(pocao.nome);
  const descricao = escaparHTML(pocao.descricao);

  return `
    <article class="cartao-pocao">
      <div class="cartao-pocao-imagem">
        <img src="${imagem}" alt="${nome}" loading="lazy"
             onerror="this.src='/images/frasco-padrao.svg'">
        <span class="preco-etiqueta">${preco}</span>
      </div>
      <div class="cartao-pocao-corpo">
        <h3>${nome}</h3>
        <p>${descricao}</p>
        <div class="cartao-pocao-acao">
          <button type="button" class="botao botao-primario botao-comprar" data-id="${pocao.id}">
            Comprar
          </button>
        </div>
      </div>
    </article>`;
}

function formatarPreco(preco) {
  const valor = Number(preco) || 0;
  return `${valor.toLocaleString("pt-BR")} moedas`;
}

function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

document.addEventListener("click", (evento) => {
  const botao = evento.target.closest(".botao-comprar");
  if (!botao) return;
  botao.disabled = true;
  const textoOriginal = botao.textContent;
  botao.textContent = "Em breve!";
  setTimeout(() => {
    botao.textContent = textoOriginal;
    botao.disabled = false;
  }, 1400);
});
