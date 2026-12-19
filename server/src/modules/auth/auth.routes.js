import { Router } from 'express'
import { validateBody } from '../../shared/validate.js'
import { loginSchema } from './auth.validation.js'
import { requireAuth } from './requireAuth.js'
import { login, logout, me } from './auth.controller.js'

export const authRouter = Router()

authRouter.post('/login', validateBody(loginSchema), login)
authRouter.post('/logout', logout)
authRouter.get('/me', requireAuth, me)
