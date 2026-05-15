import prisma from '../prisma.js'

export default {
	private: async (req, res, next) => {
		// O token pode chegar pela query string ou pelo body, dependendo da rota.
		if (!req.query.token && !req.body.token) {
			res.json({ notallowed: true })
			return
		}
		let token = ''
		if (req.query.token) {
			token = req.query.token
		}
		if (req.body.token) {
			token = req.body.token
		}
		if (token == '') {
			res.json({ invalidtoken: true })
			return
		}

		// O token salvo no usuario funciona como uma chave de sessao simples.
		const user = await prisma.user.findFirst({ where: { token } })
		if (!user) {
			res.json({ invalidtoken: true })
			return
		}

		// next() libera a requisicao para chegar ao controller da rota protegida.
		next()
	}
}
