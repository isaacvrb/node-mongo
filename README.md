# Express MongoDB REST API

API RESTful construída com Express 5, TypeScript e MongoDB. Oferece gerenciamento de usuários com validação de entradas, logging estruturado, limitação de requisições e cabeçalhos de segurança.

## Tecnologias

- **Runtime**: Node.js + TypeScript
- **Framework**: Express 5
- **Banco de dados**: MongoDB + Mongoose
- **Validação**: Zod
- **Logging**: Pino
- **Segurança**: Helmet, CORS, express-rate-limit
- **Testes**: Vitest + Supertest + mongodb-memory-server

## Funcionalidades

- CRUD completo de usuários
- Validação de entradas com schemas Zod
- Limitação de requisições — 100 por 15 minutos
- Logging estruturado em JSON com Pino
- Variáveis de ambiente validadas na inicialização (falha rápida)
- MongoDB em memória para testes isolados

## Pré-requisitos

- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) (para o MongoDB)

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://root:root@localhost:27017/express-mongo?authSource=admin
```

| Variável    | Obrigatório | Padrão        | Descrição                             |
| ----------- | ----------- | ------------- | ------------------------------------- |
| `PORT`      | Não         | `3000`        | Porta em que o servidor escuta        |
| `NODE_ENV`  | Não         | `development` | `development`, `test` ou `production` |
| `MONGO_URI` | **Sim**     | —             | String de conexão com o MongoDB       |

## Como Executar

**1. Iniciar o MongoDB com Docker**

```bash
docker compose up -d
```

**2. Instalar as dependências**

```bash
npm install
```

**3. Configurar o ambiente**

```bash
cp .env.example .env   # ou crie o .env manualmente (veja acima)
```

**4. Iniciar o servidor de desenvolvimento**

```bash
npm run dev
```

A API estará disponível em `http://localhost:3000`.

## Scripts

| Script                  | Descrição                                       |
| ----------------------- | ----------------------------------------------- |
| `npm run dev`           | Inicia o servidor com hot reload (tsx)          |
| `npm run build`         | Compila o TypeScript para `lib/`                |
| `npm start`             | Executa o código compilado em `lib/`            |
| `npm run watch`         | Compila o TypeScript em modo watch              |
| `npm test`              | Executa todos os testes uma vez                 |
| `npm run test:watch`    | Executa os testes em modo watch                 |
| `npm run test:coverage` | Executa os testes e gera relatório de cobertura |

## Endpoints da API

### Saúde

| Método | Endpoint | Descrição            |
| ------ | -------- | -------------------- |
| GET    | `/ping`  | Verificação de saúde |

### Usuários

| Método | Endpoint                       | Descrição                               |
| ------ | ------------------------------ | --------------------------------------- |
| GET    | `/users`                       | Listar usuários (paginado)              |
| GET    | `/users/:id`                   | Buscar usuário por ID                   |
| GET    | `/users/first-name/:firstName` | Buscar usuário pelo primeiro nome       |
| GET    | `/users/interest/:interest`    | Buscar usuários por interesse           |
| POST   | `/users`                       | Criar um novo usuário                   |
| PUT    | `/users/:id`                   | Atualizar usuário (atualização parcial) |
| DELETE | `/users/:id`                   | Remover usuário                         |

### Parâmetros de Query — `GET /users`

| Parâmetro  | Tipo    | Padrão | Descrição                   |
| ---------- | ------- | ------ | --------------------------- |
| `page`     | inteiro | `1`    | Número da página (mín: 1)   |
| `pageSize` | inteiro | `10`   | Itens por página (máx: 100) |

### Schema do Body do Usuário

Usado em `POST /users` (todos os campos obrigatórios) e `PUT /users/:id` (todos os campos opcionais):

```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "age": 28,
  "email": "jane.doe@example.com",
  "interests": ["música", "programação"]
}
```

| Campo       | Tipo     | Obrigatório | Descrição                 |
| ----------- | -------- | ----------- | ------------------------- |
| `firstName` | string   | Sim         | Mínimo 1 caractere        |
| `lastName`  | string   | Não         | —                         |
| `age`       | inteiro  | Sim         | Entre 0 e 120             |
| `email`     | string   | Sim         | Endereço de e-mail válido |
| `interests` | string[] | Não         | Lista de interesses       |

## Estrutura do Projeto

```
src/
├── app.ts                  # Configuração do Express
├── server.ts               # Ponto de entrada do servidor
├── logger.ts               # Instância do logger Pino
├── config/
│   └── env.ts              # Validação das variáveis de ambiente
├── controller/
│   └── userController.ts   # Handlers das requisições
├── database/
│   └── mongo.ts            # Conexão com o MongoDB
├── errors/
│   └── AppError.ts         # Classe de erro customizada
├── middlewares/
│   ├── errorHandler.ts     # Handler global de erros
│   ├── notFound.ts         # Handler de 404
│   └── validate.ts         # Middleware de validação Zod
├── models/
│   └── User.ts             # Model Mongoose do usuário
├── routes/
│   ├── index.ts            # Roteador raiz
│   └── user.routes.ts      # Rotas de usuário
├── schemas/
│   └── user.schema.ts      # Schemas Zod
├── services/
│   └── user.ts             # Lógica de negócio
└── __tests__/
    ├── globalSetup.ts      # Configuração do ambiente de testes
    ├── integration/        # Testes de integração (Supertest)
    └── unit/               # Testes unitários
```

## Testes

Os testes utilizam o [Vitest](https://vitest.dev/) com uma instância MongoDB em memória fornecida pelo `mongodb-memory-server`, dispensando qualquer banco de dados externo para executá-los.

```bash
npm test                   # execução única
npm run test:coverage      # com relatório de cobertura
```
