import { readdir } from 'node:fs/promises'
import { dirname, extname, join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import prisma from '../prisma.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const imagesPath = join(__dirname, '../../public/assets/images')

const initialStates = ['SP', 'RJ', 'MG']
const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp'])

// Transforma um slug de arquivo em um nome legivel para exibicao.
// Exemplo: "electronics" vira "Electronics".
const formatName = (slug) => {
	return slug
		.split('-')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(' ')
}

export default {
	loadInitialData: async (req, res) => {
		try {
			// upsert cria o registro se nao existir, ou atualiza se ja existir.
			// Assim a rota pode ser chamada varias vezes sem duplicar estados.
			const states = await Promise.all(
				initialStates.map((name) =>
					prisma.state.upsert({
						where: { name },
						update: {},
						create: { name }
					})
				)
			)

			const files = await readdir(imagesPath)
			const imageFiles = files.filter((file) =>
				imageExtensions.has(extname(file).toLowerCase())
			)

			// Cada imagem em public/assets/images vira uma categoria.
			// O slug vem do nome do arquivo sem a extensao.
			const categories = await Promise.all(
				imageFiles.map((file) => {
					const slug = parse(file).name

					return prisma.category.upsert({
						where: { slug },
						update: { name: formatName(slug) },
						create: {
							name: formatName(slug),
							slug
						}
					})
				})
			)

			res.json({
				states: states.length,
				categories: categories.length
			})
		} catch (error) {
			res.status(500).json({ error: error.message })
		}
	}
}
