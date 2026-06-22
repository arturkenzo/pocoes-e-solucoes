# Poções e Soluções — Atividade Prática 2

Web Service e site da loja de poções "Poções e Soluções", desenvolvido para a disciplina **SCC0219 - Introdução ao Desenvolvimento Web**.

## Funcionalidades

- **Página da loja** (`/`): descrição da botica, histórico com fotos, vitrine de poções carregadas via AJAX, rodapé com contato.
- **Administração** (`/admin`): formulário para cadastrar novas poções, tabela com listagem e botão para remover poções.
- **API REST** (`/api/pocoes`): endpoints para listar, buscar, cadastrar e remover poções.

## Tecnologias

- **Node.js** 
- **SQLite** em memória via **Sequelize**
- **Vanilla JavaScript** (fetch/AJAX)
- **CSS** com paleta escura e tipografia clássica (Gill Sans + Cormorant Garamond)

## Configuração e execução

```bash
# Instalar dependências
npm install

# Iniciar o servidor
npm start

# Modo desenvolvimento (com reload automático)
npm run dev
```

O servidor será iniciado em `http://localhost:3000`.

## Estrutura do projeto

```
├── package.json
├── README.md
├── server/
│   ├── index.js          # Servidor HTTP e rotas da API
│   └── database.js       # Modelo Sequelize e seed de poções
└── public/
    ├── index.html        # Página principal da loja
    ├── admin.html        # Página de administração
    ├── css/
    │   ├── estilo.css    # Estilos da loja
    │   └── admin.css     # Estilos da administração
    ├── js/
    │   ├── loja.js       # AJAX para vitrine de poções
    │   └── admin.js      # AJAX para CRUD de poções
    └── images/           # Imagens da loja (logo, caldeirão, fotos históricas)
```

## API

| Método | Rota               | Descrição                  |
|--------|--------------------|----------------------------|
| GET    | `/api/pocoes`      | Lista todas as poções      |
| GET    | `/api/pocoes/:id`  | Busca poção por ID         |
| POST   | `/api/pocoes`      | Cadastra nova poção        |
| DELETE | `/api/pocoes/:id`  | Remove poção por ID        |
