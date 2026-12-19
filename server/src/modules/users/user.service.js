import { User } from './user.model.js'

// Everyone a lead can pick as an owner or filter by, sorted by name.
export async function listUsers() {
  const users = await User.find().sort({ name: 1 })
  return users.map((user) => user.toJSON())
}
