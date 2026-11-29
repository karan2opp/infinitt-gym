import * as trainers from './trainers.service.js'

export const createAccount = async (req, res) => {
  const { email, password } = req.body ?? {}
  res.status(201).json(await trainers.createTrainerAccount({ trainerId: req.params.trainerId, email, password }))
}
