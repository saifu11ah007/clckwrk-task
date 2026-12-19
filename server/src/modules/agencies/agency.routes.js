import { Router } from 'express'
import { requireAuth, requireRole } from '../auth/index.js'
import { ROLES } from '../users/index.js'
import { validateBody } from '../../shared/validate.js'
import { createAgencySchema, updateAgencySchema, reassignOwnerSchema } from './agency.validation.js'
import * as controller from './agency.controller.js'

export const agenciesRouter = Router()

// Every agency route needs a logged-in user; the access rule is applied in the service.
agenciesRouter.use(requireAuth)

agenciesRouter.get('/', controller.list)
agenciesRouter.post('/', validateBody(createAgencySchema), controller.create)
agenciesRouter.get('/:id', controller.getOne)
agenciesRouter.patch('/:id', validateBody(updateAgencySchema), controller.update)
agenciesRouter.delete('/:id', controller.remove)
agenciesRouter.patch(
  '/:id/owner',
  requireRole(ROLES.LEAD),
  validateBody(reassignOwnerSchema),
  controller.reassign,
)
agenciesRouter.get('/:id/activity', controller.activity)
