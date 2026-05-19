import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Dados iniciais usados quando executamos npm run db:seed.
const states = [
	'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
	'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
	'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
].map((name) => ({ name }))

const categories = [
	{ name: 'Carros', slug: 'autos' },
	{ name: 'Motos', slug: 'motos' },
	{ name: 'Imóveis', slug: 'imoveis' },
	{ name: 'Eletrônicos', slug: 'eletronicos' },
	{ name: 'Serviços', slug: 'servicos' },
	{ name: 'Moda', slug: 'moda' },
	{ name: 'Esportes', slug: 'esportes' },
	{ name: 'Casa e jardim', slug: 'casa' }
]

async function main() {
	// upsert evita duplicacao: cria se nao existir, atualiza se ja existir.
	// Essa estrategia e didatica porque permite rodar o seed varias vezes sem erro.
	for (const s of states) {
		await prisma.state.upsert({
			where: { name: s.name },
			update: {},
			create: s
		})
	}
	for (const c of categories) {
		// Aqui os dados iniciais de categorias funcionam como base para os testes da API.
		await prisma.category.upsert({
			where: { slug: c.slug },
			update: { name: c.name },
			create: c
		})
	}
}

main()
	.then(() => console.log('Seed concluído.'))
	.catch((e) => {
		console.error(e)
		process.exit(1)
	})
	.finally(() => prisma.$disconnect())
