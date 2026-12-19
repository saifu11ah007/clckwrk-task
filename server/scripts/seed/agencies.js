import { Agency } from '../../src/modules/agencies/index.js'
import { agencyData } from './agencyData.js'
import { buildAgency } from './buildAgency.js'

// users: the seeded User documents. Returns the inserted agencies.
export async function createSeedAgencies(users) {
  const byKey = {
    saif: users.find((user) => user.email.startsWith('saif')),
    sara: users.find((user) => user.email.startsWith('sara')),
    hina: users.find((user) => user.email.startsWith('hina')),
  }
  const now = Date.now()
  const documents = agencyData.map((spec) => buildAgency(spec, byKey, now))

  // timestamps: false keeps our back-dated createdAt/updatedAt instead of "now".
  return Agency.insertMany(documents, { timestamps: false })
}
