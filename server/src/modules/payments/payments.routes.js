import express, { Router } from 'express'
import { config } from '../../config/env.js'
import { requireUser } from '../../middleware/requireUser.js'
import { httpError } from '../../utils/httpError.js'
import * as controller from './payments.controller.js'

const router = Router()

function requirePaymentsReady(_req, _res, next) {
  if (!config.paymentsReady) {
    throw httpError(
      503,
      'Payments are not configured on the server (Razorpay keys + Firebase service account, see server/.env.example)',
    )
  }
  next()
}

// Razorpay -> us. Registered before the JSON parser: the signature covers the exact bytes, so the body stays raw.
router.post('/webhook', express.raw({ type: '*/*', limit: '100kb' }), controller.webhook)

router.use(express.json({ limit: '100kb' }))

// Browser -> us, logged-in members only (Authorization: Bearer <Firebase ID token>).
router.post('/order', requirePaymentsReady, requireUser, controller.createOrder)
router.post('/verify', requirePaymentsReady, requireUser, controller.verify)

export default router
