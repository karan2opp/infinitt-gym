import express, { Router } from 'express'
import { requireAdmin } from '../../middleware/requireAdmin.js'
import { requireUser } from '../../middleware/requireUser.js'
import * as controller from './users.controller.js'

const router = Router()

// Admin panel -> change a member's role. Everything here needs a logged-in admin.
router.use(express.json({ limit: '10kb' }), requireUser, requireAdmin)

router.post('/:uid/trainer', controller.makeTrainer) //   member -> trainer
router.delete('/:uid/trainer', controller.removeTrainer) // trainer -> member

export default router
