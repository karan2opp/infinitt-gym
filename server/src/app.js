import cors from 'cors'
import express from 'express'
import { config } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import imagekitRoutes from './modules/imagekit/imagekit.routes.js'
import paymentsRoutes from './modules/payments/payments.routes.js'
import trainersRoutes from './modules/trainers/trainers.routes.js'
import usersRoutes from './modules/users/users.routes.js'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')

  app.use(
    cors({
      origin: config.allowedOrigin,
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  )

  // Body parsers are attached per router: the payments webhook needs the raw body, the rest need JSON.
  app.get('/health', (_req, res) => res.json({ ok: true }))
  app.use('/', imagekitRoutes) //            GET  /auth
  app.use('/razorpay', paymentsRoutes) //    POST /razorpay/order | /verify | /webhook
  app.use('/admin/users', usersRoutes) //    POST|DELETE /admin/users/:uid/trainer  (admins only)
  app.use('/admin/trainers', trainersRoutes) // POST /admin/trainers/:id/account  (admins only)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
