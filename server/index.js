import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Pocao, inicializarBancoDeDados } from "./database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC = path.join(__dirname, "..", "public");
const PORT = process.env.PORT || 3000;

const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".css":  "text/css; charset=utf-8",
  ".js":   "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg":  "image/svg+xml",
  ".jpg":  "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png":  "image/png",
  ".ico":  "image/x-icon",
};

function jsonRes(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

async function lerBody(req) {
  return new Promise((resolve, reject) => {
    let corpo = "";
    req.on("data", (c) => { corpo += c; });
    req.on("end", () => {
      try { resolve(JSON.parse(corpo)); }
      catch { resolve({}); }
    });
    req.on("error", reject);
  });
}

function servirArquivo(res, caminho) {
  const ext = path.extname(caminho).toLowerCase();
  const mime = MIMES[ext] || "application/octet-stream";
  fs.readFile(caminho, (err, data) => {
    if (err) {
      jsonRes(res, 404, { erro: "Arquivo não encontrado." });
      return;
    }
    res.writeHead(200, { "Content-Type": mime });
    res.end(data);
  });
}

async function rotear(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url;
  const metodo = req.method;

  const matchID = pathname.match(/^\/api\/pocoes\/(\d+)$/);
  const isAPI   = pathname.startsWith("/api/pocoes");

  if (metodo === "GET" && pathname === "/api/pocoes") {
    try {
      const pocoes = await Pocao.findAll({ order: [["createdAt", "ASC"]] });
      jsonRes(res, 200, pocoes);
    } catch { jsonRes(res, 500, { erro: "Não foi possível listar as poções." }); }
    return;
  }

  if (metodo === "GET" && matchID) {
    try {
      const pocao = await Pocao.findByPk(Number(matchID[1]));
      if (!pocao) { jsonRes(res, 404, { erro: "Poção não encontrada." }); return; }
      jsonRes(res, 200, pocao);
    } catch { jsonRes(res, 500, { erro: "Não foi possível buscar a poção." }); }
    return;
  }

  if (metodo === "POST" && pathname === "/api/pocoes") {
    try {
      const { nome, descricao, imagem, preco } = await lerBody(req);
      if (!nome || !descricao || !imagem || preco === undefined || preco === "") {
        jsonRes(res, 400, { erro: "Os campos nome, descrição, imagem e preço são obrigatórios." });
        return;
      }
      const pn = Number(preco);
      if (Number.isNaN(pn) || pn < 0) {
        jsonRes(res, 400, { erro: "O preço deve ser um número positivo." });
        return;
      }
      const nova = await Pocao.create({ nome, descricao, imagem, preco: pn });
      jsonRes(res, 201, nova);
    } catch { jsonRes(res, 500, { erro: "Não foi possível cadastrar a poção." }); }
    return;
  }

  if (metodo === "DELETE" && matchID) {
    try {
      const pocao = await Pocao.findByPk(Number(matchID[1]));
      if (!pocao) { jsonRes(res, 404, { erro: "Poção não encontrada." }); return; }
      await pocao.destroy();
      jsonRes(res, 200, { mensagem: "Poção removida com sucesso." });
    } catch { jsonRes(res, 500, { erro: "Não foi possível remover a poção." }); }
    return;
  }

  if (metodo === "GET" && (pathname === "/admin" || pathname === "/admin.html")) {
    servirArquivo(res, path.join(PUBLIC, "admin.html"));
    return;
  }

  if (metodo === "GET" && (pathname === "/" || pathname === "/index.html")) {
    servirArquivo(res, path.join(PUBLIC, "index.html"));
    return;
  }

  if (metodo === "GET") {
    const arquivo = path.join(PUBLIC, pathname === "/" ? "index.html" : pathname);
    if (arquivo.startsWith(PUBLIC)) {
      servirArquivo(res, arquivo);
    } else {
      jsonRes(res, 403, { erro: "Acesso negado." });
    }
    return;
  }

  jsonRes(res, 405, { erro: "Método não permitido." });
}

inicializarBancoDeDados().then(() => {
  http.createServer(rotear).listen(PORT, () => {
    console.log(`Poções e Soluções rodando em http://localhost:${PORT}`);
    console.log(`Página da loja:        http://localhost:${PORT}/`);
    console.log(`Página de administração: http://localhost:${PORT}/admin`);
  });
});
