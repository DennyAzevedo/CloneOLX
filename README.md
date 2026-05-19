# Clone OLX Backend

API backend inspirada no funcionamento de um sistema de classificados online no estilo OLX. O projeto permite cadastrar usuários, autenticar por token, listar estados e categorias, criar anúncios com imagens, consultar anúncios e editar dados do usuário ou do anúncio.

Este projeto foi criado para estudos de Node.js a partir de conteúdos da [B7Web](https://b7web.com.br/) e utilizado em aulas do Curso Técnico de Informática para Internet do [IFSP](https://ifspcaraguatatuba.edu.br/), campus Caraguatatuba.

## Como Ler o Projeto

Para fins de estudo, vale observar o projeto nesta ordem:

1. `server.js`: sobe a aplicação, configura middlewares globais e conecta com o banco.
2. `src/routes.js`: centraliza as rotas da API.
3. `src/controllers/`: contém a regra de negócio de cada recurso.
4. `src/validators/`: valida os dados antes de chegarem ao controller.
5. `src/middlewares/Auth.js`: protege rotas que exigem token.
6. `prisma/schema.prisma`: mostra como as tabelas do MySQL foram modeladas.
7. `prisma/seed.js` e `POST /seed`: criam dados iniciais para testes.

## Conceitos Importantes Para Aula

- `req.body`, `req.query` e `req.params` mostram formas diferentes de receber dados na requisição.
- `express-validator` impede que dados errados avancem para o controller.
- `middleware` é um código que roda antes da rota final e pode liberar ou bloquear o acesso.
- `Prisma` faz a ponte entre o JavaScript e o MySQL usando models e relacionamentos.
- O campo `images` do modelo `Ad` usa `Json` para guardar uma lista de imagens do anúncio.
- O token salvo no banco funciona como uma sessão simples para identificar o usuário autenticado.

## Fluxo da Aplicação

Um resumo útil para os alunos:

1. O cliente envia a requisição.
2. O validator verifica os dados básicos.
3. O middleware de autenticação confere o token, quando necessário.
4. O controller executa a regra de negócio.
5. O Prisma consulta ou altera os dados no MySQL.
6. A API devolve a resposta em JSON.

## Tecnologias

- Node.js 24.x
- Express
- Prisma ORM
- MySQL
- ES Modules
- bcrypt
- express-validator
- express-fileupload
- Jimp
- Nodemon

## Preparando o Ambiente

Instale as dependências:

```bash
npm install
```

Crie um banco MySQL para o projeto. Exemplo:

```sql
CREATE DATABASE cloneolx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Configure o arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="mysql://USUARIO:SENHA@localhost:3306/cloneolx"
PORT=4000
BASE=http://localhost:4000
```

Execute as migrations do Prisma:

```bash
npm run db:migrate
```

Esse comando cria ou atualiza as tabelas no MySQL de acordo com o arquivo `prisma/schema.prisma`.

Gere o Prisma Client, se necessário:

```bash
npm run db:generate
```

Esse comando gera o cliente usado no código para acessar o banco com autocomplete e tipagem.

## Executando o Projeto

Para rodar em modo desenvolvimento:

```bash
npm run startdev
```

Para rodar em modo normal:

```bash
npm start
```

Com a configuração padrão, a API ficará disponível em:

```text
http://localhost:4000
```

## Carga Inicial de Dados

O projeto possui um endpoint para cadastrar dados básicos pelo Postman, Insomnia ou ferramenta semelhante:

```http
POST http://localhost:4000/seed
```

Esse endpoint cria três estados iniciais e cadastra uma categoria para cada imagem encontrada em `public/assets/images`. O `slug` da categoria é gerado a partir do nome do arquivo sem a extensão.

Exemplo:

```text
public/assets/images/cars.png -> slug cars
public/assets/images/electronics.png -> slug electronics
```

O endpoint usa `upsert`, então pode ser executado mais de uma vez sem duplicar registros.

Se a turma quiser entender a diferença entre as duas abordagens, compare este endpoint com o arquivo `prisma/seed.js`:

- `prisma/seed.js` é executado pelo comando `npm run db:seed`.
- `POST /seed` é executado via HTTP e é útil para testes manuais no Postman.

Ambos fazem a mesma ideia geral: preparar o banco com dados iniciais.

## Autenticação

O login retorna um `token` que precisa ser enviado depois nas rotas protegidas.

Exemplos:

- `GET /user/me?token=...`
- `PUT /user/me` com `token` no corpo da requisição
- `POST /ad/add` com `token` no corpo da requisição

Esse token não é JWT. Ele é um valor aleatório salvo no banco e comparado a cada requisição protegida.

## Envio De Imagens

As rotas de anúncio aceitam upload de imagem via `express-fileupload`.

- Uma imagem chega como objeto único.
- Várias imagens chegam como array.
- As imagens são tratadas com `Jimp` antes de serem salvas em `public/media`.

Esse fluxo é importante para mostrar aos alunos como um backend recebe arquivos e normaliza o formato antes de gravar no disco.

## Prisma E MySQL

O arquivo `prisma/schema.prisma` é a base do banco no projeto. Ele mostra:

- `State` como tabela de estados.
- `Category` como tabela de categorias.
- `User` como tabela de usuários.
- `Ad` como tabela de anúncios.

Os relacionamentos aparecem quando um model usa campos como `stateId`, `categoryId` e `userId` junto com `@relation(...)`.

Para os alunos, esse ponto é útil porque conecta o que eles já conhecem de banco de dados com a forma como o Prisma descreve a estrutura.

## Scripts Disponíveis

```bash
npm start
npm run startdev
npm run db:migrate
npm run db:generate
npm run db:push
npm run db:seed
```

## Principais Rotas

- `GET /ping`: testa se a API está respondendo
- `POST /seed`: cadastra dados iniciais
- `GET /states`: lista estados
- `GET /categories`: lista categorias
- `POST /user/signup`: cadastra usuário
- `POST /user/signin`: autentica usuário
- `GET /user/me`: retorna dados do usuário autenticado
- `PUT /user/me`: atualiza dados do usuário
- `POST /ad/add`: cria anúncio
- `GET /ad/list`: lista anúncios
- `GET /ad/item`: exibe um anúncio
- `PUT /ad/:id`: edita um anúncio
