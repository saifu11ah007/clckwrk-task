import { config } from './config.js'
import { connectDatabase } from './db.js'
import { createApp } from './app.js'

async function start() {
  await connectDatabase(config.mongoUri)
  console.log('MongoDB connected')

  const app = createApp()
  app.listen(config.port, () => {
    console.log(`API running on http://localhost:${config.port}`)
  })
}

start().catch((err) => {
  console.error('Failed to start:', err.message)
  process.exit(1)
})
