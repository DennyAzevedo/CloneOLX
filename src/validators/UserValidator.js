import { checkSchema } from 'express-validator'

// Regras de validacao para atualizar usuario.
// Campos opcionais permitem enviar somente o que precisa ser alterado.
export default {
	editAction: checkSchema({
		// O token e obrigatorio porque a edicao so pode acontecer com usuario autenticado.
		// Os demais campos sao opcionais para permitir edicao parcial do cadastro.
		token: {
			notEmpty: true
		},
		name: {
			optional: true,
			trim: true,
			isLength: {
				options: { min: 2}
			},
			errorMessage: 'Nome precisa ter pelo menos 2 caracteres'
		},
		email: {
			optional: true,
			isEmail: true,
			normalizeEmail: true,
			errorMessage: 'E-mail inválido'
		},
		password: {
			optional: true,
			isLength: {
				options: { min: 2 }
			},
			 errorMessage: 'Senha precisa ter pelo menos 2 caracteres'
		},
		state: {
			optional: true,
			notEmpty: true,
			errorMessage: 'Estado não preenchido'
		}
	})
}