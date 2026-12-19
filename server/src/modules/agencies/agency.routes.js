import { Router } from 'express'
import { requireAuth, requireRole } from '../auth/index.js'
import { ROLES } from '../users/index.js'
import { validateBody, validateQuery } from '../../shared/validate.js'
import { createAgencySchema, updateAgencySchema, reassignOwnerSchema } from './agency.validation.js'
import * as controller from './agency.controller.js'
import { listQuerySchema } from './search/listQuery.validation.js'
import { uploadCsv } from './import/upload.js'
import { importCsv } from './import/import.controller.js'
import { stageChangeSchema } from './stage/stage.validation.js'
import { moveStage } from './stage/stage.controller.js'
import { noteTextSchema } from './notes/notes.validation.js'
import { createNote, updateNote } from './notes/notes.controller.js'
import { followUpSchema } from './followup/followUp.validation.js'
import { updateFollowUp, overdue } from './followup/followUp.controller.js'

export const agenciesRouter = Router()

// Every agency route needs a logged-in user; the access rule is applied in the service.
agenciesRouter.use(requireAuth)

agenciesRouter.get('/', validateQuery(listQuerySchema), controller.list)
agenciesRouter.post('/', validateBody(createAgencySchema), controller.create)
agenciesRouter.post('/import', uploadCsv, importCsv)
// Must stay above '/:id', or Express would read "overdue" as an agency id.
agenciesRouter.get('/overdue', overdue)
agenciesRouter.get('/:id', controller.getOne)
agenciesRouter.patch('/:id', validateBody(updateAgencySchema), controller.update)
agenciesRouter.delete('/:id', controller.remove)
agenciesRouter.patch(
  '/:id/owner',
  requireRole(ROLES.LEAD),
  validateBody(reassignOwnerSchema),
  controller.reassign,
)
agenciesRouter.patch('/:id/stage', validateBody(stageChangeSchema), moveStage)
agenciesRouter.get('/:id/activity', controller.activity)
agenciesRouter.post('/:id/notes', validateBody(noteTextSchema), createNote)
agenciesRouter.patch('/:id/notes/:noteId', validateBody(noteTextSchema), updateNote)
agenciesRouter.patch('/:id/follow-up', validateBody(followUpSchema), updateFollowUp)
