import { changeStage } from './stage.service.js'

export async function moveStage(req, res) {
  const agency = await changeStage(req.user, req.params.id, req.body)
  res.json({ agency })
}
