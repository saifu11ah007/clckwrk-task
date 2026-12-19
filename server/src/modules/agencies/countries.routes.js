import { Router } from 'express'
import { requireAuth } from '../auth/index.js'
import { countries } from './countries.js'

export const countriesRouter = Router()

// The full list for country dropdowns: [{ code: 'PK', name: 'Pakistan' }, ...]
countriesRouter.get('/', requireAuth, (req, res) => {
  res.json({ countries })
})
