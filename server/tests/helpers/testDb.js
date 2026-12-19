import mongoose from 'mongoose'
import { config } from '../../src/config.js'

// Connects to the test database. Refuses any database whose name doesn't end in
// "_test", so a wrong .env can never wipe real data.
export async function connectTestDb() {
  if (!config.mongoUriTest) {
    throw new Error('Missing MONGO_URI_TEST in server/.env')
  }

  await mongoose.connect(config.mongoUriTest)

  const dbName = mongoose.connection.name
  if (!dbName.endsWith('_test')) {
    await mongoose.disconnect()
    throw new Error(`Refusing to run tests on "${dbName}": name must end in _test`)
  }

  // Build indexes (e.g. unique email) before any test inserts data.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()))
}

export async function clearTestDb() {
  const collections = Object.values(mongoose.connection.collections)
  await Promise.all(collections.map((collection) => collection.deleteMany({})))
}

export async function closeTestDb() {
  await mongoose.disconnect()
}
