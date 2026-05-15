import 'dotenv/config.js'
import express from 'express'
import cors from 'cors'
import fileupload from 'express-fileupload'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import prisma from './src/prisma.js'
import apiRoutes from './src/routes.js'

// Em ES Modules nao existe __dirname automaticamente.
// Estas duas linhas recriam o caminho absoluto da pasta raiz do projeto.
const __dirname = dirname(fileURLToPath(import.meta.url))

// Testa a conexao com o banco logo ao iniciar a API.
// Isso ajuda a identificar rapidamente problemas no MySQL ou no DATABASE_URL.
prisma
	.$connect()
	.then(() => console.log('MySQL (Prisma) conectado.'))
	.catch((error) => console.log('Erro ao conectar ao banco: ', error.message))

const server = express()

// Middlewares globais: configuram CORS, JSON, formularios, upload e arquivos publicos.
server.use(cors())
server.use(express.json())
server.use(express.urlencoded({ extended: true }))
server.use(fileupload())
server.use(express.static(join(__dirname, 'public')))

// Todas as rotas da aplicacao ficam centralizadas no arquivo src/routes.js.
server.use('/', apiRoutes)

server.listen(process.env.PORT, () => {
	console.log(`- Rodando no endereço: ${process.env.BASE}`)
})
