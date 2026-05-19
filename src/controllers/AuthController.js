import bcrypt from 'bcrypt'
import { validationResult, matchedData } from 'express-validator'
import prisma from '../prisma.js'

// Converte ids recebidos por formulario ou JSON para numero inteiro.
// O Prisma espera Int nos campos id, stateId, categoryId e userId.
const parseId = (value) => {
	const id = Number(value)
	return Number.isInteger(id) && id > 0 ? id : null
}

export default {
	signin: async (req, res) => {
		// validationResult le os erros gerados pelos validators da rota.
		// Assim o controller so continua quando o formato basico do login esta correto.
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			res.json({ error: errors.mapped() })
			return
		}
		const data = matchedData(req)

		const user = await prisma.user.findFirst({ where: { email: data.email } })
		if (!user) {
			res.json({ error: 'E-mail e/ou Senha errados!' })
			return
		}

		// Nunca comparamos senhas em texto puro.
		// bcrypt compara a senha enviada com o hash salvo no banco.
		const match = await bcrypt.compare(data.password, user.passwordHash)
		if (!match) {
			res.json({ error: 'E-mail e/ou Senha errados!' })
			return
		}

		// Gera um token simples para identificar o usuario nas proximas requisicoes.
		// O valor nao precisa ser previsivel; ele so precisa ser diferente para cada login.
		const payload = (Date.now() + Math.random()).toString()
		const token = await bcrypt.hash(payload, 10)
		await prisma.user.update({
			where: { id: user.id },
			data: { token }
		})

		res.json({ token, email: data.email })
	},
	signup: async (req, res) => {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			res.json({ error: errors.mapped() })
			return
		}
		const data = matchedData(req)

		// Antes de criar o usuario, verificamos se o e-mail ja esta cadastrado.
		const existing = await prisma.user.findFirst({ where: { email: data.email } })
		if (existing) {
			res.json({
				error: { email: { msg: 'E-mail já existe' } }
			})
			return
		}

		// O cadastro exige que o estado enviado exista na tabela State.
		// Isso mostra na pratica como uma tabela se relaciona com outra no banco.
		const stateId = parseId(data.state)
		if (!stateId) {
			res.json({
				error: { state: { msg: 'Estado inválido' } }
			})
			return
		}

		const stateItem = await prisma.state.findUnique({ where: { id: stateId } })
		if (!stateItem) {
			res.json({
				error: { state: { msg: 'Estado não existe' } }
			})
			return
		}

		// A senha salva no banco sempre deve ser o hash, nunca o valor original.
		const passwordHash = await bcrypt.hash(data.password, 10)
		const payload = (Date.now() + Math.random()).toString()
		const token = await bcrypt.hash(payload, 10)

		const newUser = await prisma.user.create({
			data: {
				name: data.name,
				email: data.email,
				passwordHash,
				token,
				stateId
			}
		})

		res.json({ token: newUser.token })
	}
}
