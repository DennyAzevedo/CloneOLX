import { checkSchema } from 'express-validator'

// Validators ficam antes dos controllers nas rotas.
// Eles impedem que dados incompletos ou mal formatados cheguem a regra de negocio.
export default {
	signup: checkSchema({
		// Nesta etapa validamos o cadastro antes de chegar no controller.
		// Se o dado estiver invalido, a regra de negocio nem e executada.
		name: {
			trim: true,
			isLength: {
				options: { min: 2}
			},
			errorMessage: 'Nome precisa ter pelo menos 2 caracteres'
		},
		email: {
			isEmail: true,
			normalizeEmail: true,
			errorMessage: 'E-mail inválido'
		},
		password: {
			isLength: {
				options: { min: 2 }
			},
			 errorMessage: 'Senha precisa ter pelo menos 2 caracteres'
		},
		state: {
			notEmpty: true,
			errorMessage: 'Estado não preenchido'
		}
	}),
	signin: checkSchema({
		email: {
		// O login tambem passa por validacao basica de formato.
		// Assim o controller pode focar em consultar o banco e comparar a senha.
			isEmail: true,
			normalizeEmail: true,
			errorMessage: 'E-mail inválido'
		},
		password: {
			isLength: {
				options: { min: 2 }
			},
			 errorMessage: 'Senha precisa ter pelo menos 2 caracteres'
		}
	})
}