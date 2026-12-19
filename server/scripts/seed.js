import { config } from '../src/config.js'
import { connectDatabase, disconnectDatabase } from '../src/db.js'
import { User } from '../src/modules/users/index.js'
import { Agency } from '../src/modules/agencies/index.js'
import { createSeedUsers, SEED_PASSWORD } from './seed/users.js'
import { createSeedAgencies } from './seed/agencies.js'

async function seed() {
  await connectDatabase(config.mongoUri)

  // Start from a clean database every time.
  await Agency.deleteMany({})
  await User.deleteMany({})
  await Promise.all([User.init(), Agency.init()])

  const users = await createSeedUsers()
  const agencies = await createSeedAgencies(users)

  console.log('Seed complete: %d users, %d agencies.', users.length, agencies.length)
  console.log('Log in with any of these (password: %s):', SEED_PASSWORD)
  for (const user of users) {
    console.log(`  ${user.role.padEnd(9)} ${user.email}`)
  }
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message)
    process.exitCode = 1
  })
  .finally(disconnectDatabase)
