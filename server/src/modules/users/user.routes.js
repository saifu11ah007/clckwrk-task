import { Router } from 'express'
import { requireAuth, requireRole } from '../auth/index.js'
import { ROLES } from './roles.js'
import { getUsers } from './user.controller.js'

export const usersRouter = Router()

// Only leads need the user list (owner picker and owner filter).
usersRouter.get('/', requireAuth, requireRole(ROLES.LEAD), getUsers)
