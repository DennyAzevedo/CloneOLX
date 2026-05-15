import { PrismaClient } from '@prisma/client'

// Instancia unica do Prisma Client usada pelos controllers.
// Centralizar aqui evita criar varias conexoes com o banco em arquivos diferentes.
const prisma = new PrismaClient()

export default prisma
