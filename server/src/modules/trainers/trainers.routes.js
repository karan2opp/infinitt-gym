import express, { Router } from 'express'
import { requireAdmin } from '../../middleware/requireAdmin.js'
import { requireUser } from '../../middleware/requireUser.js'
import * as controller from './trainers.controller.js'

const router = Router()

// Admin panel -> trainer logins. Everything here needs a logged-in admin.
router.use(express.json({ limit: '10kb' }), requireUser, requireAdmin)

router.post('/:trainerId/account', controller.createAccount)
router.delete('/:trainerId/account', controller.removeAccount)

export default router
