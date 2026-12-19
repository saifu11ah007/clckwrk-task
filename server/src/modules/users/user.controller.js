import { listUsers } from './user.service.js'

export async function getUsers(req, res) {
  const users = await listUsers()
  res.json({ users })
}
