# Clone OLX Backend

API backend inspirada no funcionamento de um sistema de classificados online no estilo OLX. O projeto permite cadastrar usuários, autenticar por token, listar estados e categorias, criar anúncios com imagens, consultar anúncios e editar dados do usuário ou do anúncio.

Este projeto foi criado para estudos de Node.js a partir de conteúdos da [B7Web](https://b7web.com.br/) e utilizado em aulas do Curso Técnico de Informática para Internet do [IFSP](https://ifspcaraguatatuba.edu.br/), campus Caraguatatuba.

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

Gere o Prisma Client, se necessário:

```bash
npm run db:generate
```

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
