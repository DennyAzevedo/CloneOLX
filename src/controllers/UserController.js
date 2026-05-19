import { validationResult, matchedData } from 'express-validator'
import bcrypt from 'bcrypt'
import prisma from '../prisma.js'

// Helper para garantir que ids vindos da requisicao sejam numeros validos.
const parseId = (value) => {
	const id = Number(value)
	return Number.isInteger(id) && id > 0 ? id : null
}

export default {
	getStates: async (req, res) => {
		// Lista os estados para preencher selects no frontend.
		// Em aula, e um bom exemplo de leitura simples no banco com ordenacao.
		const states = await prisma.state.findMany({ orderBy: { name: 'asc' } })
		res.json({ states })
	},
	info: async (req, res) => {
		let token = req.query.token

		// O usuario logado e identificado pelo token salvo no banco.
		const user = await prisma.user.findFirst({ where: { token } })
		if (!user) {
			res.json({ error: 'Token inválido' })
			return
		}
		const state = await prisma.state.findUnique({ where: { id: user.stateId } })
		const ads = await prisma.ad.findMany({ where: { userId: user.id } })

		let adList = []
		// Monta uma resposta mais amigavel, incluindo o slug da categoria de cada anuncio.
		// Essa transformacao e importante porque a tela nao precisa receber todos os dados brutos do banco.
		for (let i in ads) {
			const cat = await prisma.category.findUnique({ where: { id: ads[i].categoryId } })
			adList.push({
				id: ads[i].id,
				status: ads[i].status,
				images: ads[i].images,
				dateCreated: ads[i].dateCreated,
				title: ads[i].title,
				price: ads[i].price,
				priceNegotiable: ads[i].priceNegotiable,
				description: ads[i].description,
				views: ads[i].views,
				category: cat ? cat.slug : null
			})
		}

		res.json({
			name: user.name,
			email: user.email,
			state: state ? state.name : null,
			ads: adList
		})
	},
	editAction: async (req, res) => {
		const errors = validationResult(req)
		if (!errors.isEmpty()) {
			res.json({ error: errors.mapped() })
			return
		}
		const data = matchedData(req)
		let updates = {}

		// O objeto updates recebe apenas os campos enviados na requisicao.
		// Isso permite atualizar parcialmente o cadastro do usuario.
		// Em termos de aula, isso ajuda a mostrar a diferenca entre criar e editar dados.
		if (data.name) {
			updates.name = data.name
		}
		if (data.email) {
			const emailCheck = await prisma.user.findFirst({ where: { email: data.email } })
			if (emailCheck) {
				res.json({ error: 'E-mail já existente!' })
				return
			}
			updates.email = data.email
		}
		if (data.state) {
			// Como stateId e inteiro no banco, convertemos antes de consultar o Prisma.
			const stateId = parseId(data.state)
			if (!stateId) {
				res.json({ error: 'Estado inválido' })
				return
			}
			const stateCheck = await prisma.state.findUnique({ where: { id: stateId } })
			if (!stateCheck) {
				res.json({ error: 'Estado não existe' })
				return
			}
			updates.stateId = stateId
		}
		if (data.password) {
			updates.passwordHash = await bcrypt.hash(data.password, 10)
		}
		await prisma.user.updateMany({
			where: { token: data.token },
			data: updates
		})

		res.json({ update: 'ok' })
	}
}
