import express, { Router } from 'express'
import { requireAdmin } from '../../middleware/requireAdmin.js'
import { requireUser } from '../../middleware/requireUser.js'
import * as controller from './trainers.controller.js'

const router = Router()

// Admin panel -> give a trainer profile with no account its own login. Admins only.
router.use(express.json({ limit: '10kb' }), requireUser, requireAdmin)

router.post('/:trainerId/account', controller.createAccount)

export default router
