import * as users from './users.service.js'

export const makeTrainer = async (req, res) => {
  const { trainerId, speciality, bio } = req.body ?? {}
  res.json(await users.promoteToTrainer({ uid: req.params.uid, trainerId, speciality, bio }))
}

export const removeTrainer = async (req, res) => {
  res.json(await users.demoteTrainer({ uid: req.params.uid }))
}
