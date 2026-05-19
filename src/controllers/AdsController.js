import { v4 as uuidv4 } from 'uuid'
import jimp from 'jimp'
import prisma from '../prisma.js'

// Garante que ids recebidos como texto sejam convertidos para Int.
const parseId = (value) => {
	const id = Number(value)
	return Number.isInteger(id) && id > 0 ? id : null
}

// Salva a imagem enviada no upload, padronizando tamanho, qualidade e nome do arquivo.
const addImage = async (buffer) => {
	let newName = `${uuidv4()}.jpg`
	let tmpImg = await jimp.read(buffer)
	// cover ajusta a imagem para um quadrado, o que ajuda a padronizar a galeria.
	tmpImg.cover(500, 500).quality(80).write(`./public/media/${newName}`)
	return newName
}

export default {
	getCategories: async (req, res) => {
		const cats = await prisma.category.findMany({ orderBy: { name: 'asc' } })
		let categories = []

		// A API devolve tambem a URL da imagem da categoria para facilitar o frontend.
		// Isso evita que a tela precise montar caminhos manualmente.
		for (let i in cats) {
			categories.push({
				...cats[i],
				img: `${process.env.BASE}/assets/images/${cats[i].slug}.png`
			})
		}
		res.json({ categories })
	},
	addAction: async (req, res) => {
		let { title, price, priceneg, desc, cat, token } = req.body

		// O anuncio sempre pertence ao usuario identificado pelo token.
		// Assim o backend nao depende apenas do que veio na tela para saber quem criou o anuncio.
		const user = await prisma.user.findFirst({ where: { token } })
		if (!user) {
			res.json({ error: 'Usuário não encontrado' })
			return
		}
		if (!title || !cat) {
			res.json({ error: 'Titulo e/ou categoria não foram preenchidos' })
			return
		}
		const categoryId = parseId(cat)
		if (!categoryId) {
			res.json({ error: 'ID de categoria inválido' })
			return
		}
		const category = await prisma.category.findUnique({ where: { id: categoryId } })
		if (!category) {
			res.json({ error: 'Categoria inexistente' })
			return
		}

		// Converte preco em formato brasileiro para numero.
		// Exemplo: "R$ 1.200,50" vira 1200.50.
		if (price) {
			price = price
				.replace('.', '')
				.replace(',', '.')
				.replace('R$ ', '')
			price = parseFloat(price)
		} else {
			price = 0
		}

		const images = []

		// express-fileupload envia uma unica imagem como objeto e varias imagens como array.
		if (req.files && req.files.img) {
			if (req.files.img.length == undefined) {
				if (['image/jpeg', 'image/jpg', 'image/png'].includes(req.files.img.mimetype)) {
					let url = await addImage(req.files.img.data)
					images.push({
						url,
						default: false
					})
				}
			} else {
				for (const img of req.files.img) {
					if (['image/jpeg', 'image/jpg', 'image/png'].includes(img.mimetype)) {
						let url = await addImage(img.data)
						images.push({
							url,
							default: false
						})
					}
				}
			}
		}
		if (images.length > 0) {
			images[0].default = true
		}

		// Cria o anuncio relacionando usuario, estado e categoria por seus ids.
		const info = await prisma.ad.create({
			data: {
				status: true,
				userId: user.id,
				stateId: user.stateId,
				dateCreated: new Date(),
				title,
				categoryId,
				price,
				priceNegotiable: priceneg == 'true',
				description: desc || '',
				views: 0,
				images
			}
		})
		res.json({ id: info.id })
	},
	getList: async (req, res) => {
		let { sort = 'asc', offset = 0, limit = 8, q, cat, state } = req.query

		// O objeto where e montado dinamicamente conforme os filtros enviados na URL.
		// Esse padrao aparece bastante em buscas com filtros opcionais.
		const where = { status: true }
		if (q) {
			where.title = { contains: q }
		}
		if (cat) {
			const c = await prisma.category.findFirst({ where: { slug: cat } })
			if (c) {
				where.categoryId = c.id
			}
		}
		if (state) {
			const s = await prisma.state.findFirst({
				where: { name: state.toUpperCase() }
			})
			if (s) {
				where.stateId = s.id
			}
		}
		const total = await prisma.ad.count({ where })

		// skip e take implementam paginacao simples.
		// Junto com count, eles permitem montar listagens com total de resultados.
		const adsData = await prisma.ad.findMany({
			where,
			orderBy: { dateCreated: sort == 'desc' ? 'desc' : 'asc' },
			skip: parseInt(offset, 10),
			take: parseInt(limit, 10)
		})
		let ads = []

		// A listagem retorna um resumo do anuncio, incluindo apenas a imagem principal.
		for (let i in adsData) {
			let image
			const imgs = Array.isArray(adsData[i].images) ? adsData[i].images : []
			let defaulImg = imgs.find((e) => e.default)
			if (defaulImg) {
				image = `${process.env.BASE}/media/${defaulImg.url}`
			} else {
				image = `${process.env.BASE}/media/defaul.jpg`
			}
			ads.push({
				id: adsData[i].id,
				title: adsData[i].title,
				price: adsData[i].price,
				priceNegotiable: adsData[i].priceNegotiable,
				image
			})
		}
		res.json({ ads, total })
	},
	getItem: async (req, res) => {
		let { id, other = null } = req.query
		if (!id) {
			res.json({ error: 'Sem produto' })
			return
		}
		id = parseId(id)
		if (!id) {
			res.json({ error: 'ID inválido' })
			return
		}
		const ad = await prisma.ad.findUnique({ where: { id } })
		if (!ad) {
			res.json({ error: 'Produto inexistente' })
			return
		}

		// Ao abrir o detalhe do anuncio, incrementamos o contador de visualizacoes.
		// Isso mostra uma operacao de leitura que tambem gera uma escrita no banco.
		await prisma.ad.update({
			where: { id: ad.id },
			data: { views: ad.views + 1 }
		})
		const adViews = ad.views + 1
		let images = []
		const imgs = Array.isArray(ad.images) ? ad.images : []
		for (let i in imgs) {
			images.push(`${process.env.BASE}/media/${imgs[i].url}`)
		}
		let category = await prisma.category.findUnique({ where: { id: ad.categoryId } })
		let userInfo = await prisma.user.findUnique({ where: { id: ad.userId } })
		let stateInfo = await prisma.state.findUnique({ where: { id: ad.stateId } })
		let others = []
		if (other) {
			// Quando other e enviado, a API retorna outros anuncios do mesmo usuario.
			// Esse recurso ajuda a montar a pagina de detalhe com sugestoes relacionadas.
			const otherData = await prisma.ad.findMany({
				where: { status: true, userId: ad.userId }
			})
			for (let i in otherData) {
				if (otherData[i].id != ad.id) {
					let image = `${process.env.BASE}/media/default.jpg`
					const oImgs = Array.isArray(otherData[i].images) ? otherData[i].images : []
					let defaultImg = oImgs.find((e) => e.default)
					if (defaultImg) {
						image = `${process.env.BASE}/media/${defaultImg.url}`
					}
					others.push({
						id: otherData[i].id,
						title: otherData[i].title,
						price: otherData[i].price,
						priceNegotiable: otherData[i].priceNegotiable,
						image
					})
				}
			}
		}
		res.json({
			id: ad.id,
			title: ad.title,
			price: ad.price,
			priceNegotiable: ad.priceNegotiable,
			description: ad.description,
			dateCreated: ad.dateCreated,
			views: adViews,
			images,
			category: category
				? { _id: category.id, name: category.name, slug: category.slug }
				: null,
			userInfo: {
				name: userInfo ? userInfo.name : '',
				email: userInfo ? userInfo.email : ''
			},
			stateName: stateInfo ? stateInfo.name : '',
			others
		})
	},
	editAction: async (req, res) => {
		let { id } = req.params
		let { title, status, price, priceneg, desc, cat, images, token } = req.body
		id = parseId(id)
		if (!id) {
			res.json({ error: 'ID inválido' })
			return
		}
		const ad = await prisma.ad.findUnique({ where: { id } })
		if (!ad) {
			res.json({ error: 'Anúncio inexistente' })
			return
		}
		const user = await prisma.user.findFirst({ where: { token } })
		if (!user || user.id !== ad.userId) {
			res.json({ error: 'Este anúncio não é seu' })
			return
		}

		// Apenas os campos enviados entram em updates.
		// Isso permite editar parcialmente o anuncio.
		// O fluxo tambem mostra como tratar uploads novos sem apagar as imagens antigas.
		let updates = {}
		if (title) {
			updates.title = title
		}
		if (price) {
			price = price
				.replace('.', '')
				.replace(',', '.')
				.replace('R$ ', '')
			price = parseFloat(price)
			updates.price = price
		}
		if (priceneg !== undefined && priceneg !== '') {
			updates.priceNegotiable = priceneg === true || priceneg === 'true'
		}
		if (status !== undefined && status !== '') {
			updates.status = status === true || status === 'true'
		}
		if (desc) {
			updates.description = desc
		}
		if (cat) {
			const category = await prisma.category.findFirst({ where: { slug: cat } })
			if (!category) {
				res.json({ error: 'Categoria inexistente' })
				return
			}
			updates.categoryId = category.id
		}
		if (images) {
			let parsed = images
			if (typeof images === 'string') {
				try {
					parsed = JSON.parse(images)
				} catch {
					parsed = images
				}
			}
			updates.images = parsed
		}
		if (Object.keys(updates).length > 0) {
			// Primeiro atualizamos os campos textuais e numericos do anuncio.
			await prisma.ad.update({
				where: { id },
				data: updates
			})
		}
		if (req.files && req.files.img) {
			// Depois, se houver upload, adicionamos novas imagens ao array ja salvo.
			const adI = await prisma.ad.findUnique({ where: { id } })
			const arr = Array.isArray(adI.images) ? [...adI.images] : []
			if (req.files.img.length == undefined) {
				if (['image/jpeg', 'image/jpg', 'image/png'].includes(req.files.img.mimetype)) {
					let url = await addImage(req.files.img.data)
					arr.push({
						url,
						default: false
					})
				}
			} else {
				for (const img of req.files.img) {
					if (['image/jpeg', 'image/jpg', 'image/png'].includes(img.mimetype)) {
						let url = await addImage(img.data)
						arr.push({
							url,
							default: false
						})
					}
				}
			}
			await prisma.ad.update({
				where: { id },
				data: { images: arr }
			})
		}
		res.json({ error: '' })
	}
}
