import express from 'express'
import Auth from './middlewares/Auth.js'
import AuthValidator from './validators/AuthValidator.js'
import UserValidator from './validators/UserValidator.js'
import AuthController from './controllers/AuthController.js'
import UserController from './controllers/UserController.js'
import AdsController from './controllers/AdsController.js'
import SeedController from './controllers/SeedController.js'

const router = express.Router()

// Rota simples para testar se a API esta online.
// Ela e muito util em aula para confirmar que o servidor subiu antes de testar o restante.
router.get('/ping', (req, res) => {
	res.json({ pong: true })
})

// Rota de apoio para preparar dados iniciais durante aulas e testes.
// Ela nao e uma regra de negocio do sistema final; e apenas um recurso didatico.
router.post('/seed', SeedController.loadInitialData)

// Rotas publicas de consulta.
// Nao exigem login porque apenas retornam informacoes para preenchimento de telas.
router.get('/states', UserController.getStates)
router.get('/categories', AdsController.getCategories)

// Rotas de autenticacao e cadastro de usuario.
// Os validators entram antes do controller para impedir dados invalidos.
router.post('/user/signin', AuthValidator.signin, AuthController.signin)
router.post('/user/signup', AuthValidator.signup, AuthController.signup)

// Rotas protegidas: antes do controller, o middleware Auth.private valida o token.
// Se o token nao existir ou nao bater com o banco, a requisicao e bloqueada.
router.get('/user/me', Auth.private, UserController.info)
router.put('/user/me', UserValidator.editAction, Auth.private, UserController.editAction)

// Rotas de anuncios.
// O cadastro e a edicao exigem autenticacao, mas a listagem e a consulta publica nao.
router.post('/ad/add', Auth.private, AdsController.addAction)
router.get('/ad/list', AdsController.getList)
router.get('/ad/item', AdsController.getItem)
router.put('/ad/:id', Auth.private, AdsController.editAction)

export default router