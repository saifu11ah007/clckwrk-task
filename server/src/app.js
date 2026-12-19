import express from 'express'
import cookieParser from 'cookie-parser'
import { authRouter } from './modules/auth/index.js'
import { usersRouter } from './modules/users/index.js'
import { agenciesRouter, countriesRouter } from './modules/agencies/index.js'
import { notFound, errorHandler } from './shared/errorHandler.js'

// The app is built here without listening, so tests can import it directly.
export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api/auth', authRouter)
  app.use('/api/users', usersRouter)
  app.use('/api/agencies', agenciesRouter)
  app.use('/api/countries', countriesRouter)

  app.use('/api', notFound)
  app.use(errorHandler)

  return app
}
