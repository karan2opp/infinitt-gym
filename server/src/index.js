// API server (Express). Holds the secrets the browser must never see, and is the only thing that writes memberships.
//
//   src/config/      env + Firebase Admin setup
//   src/middleware/  auth (Firebase ID token) and error handling
//   src/modules/     one folder per feature, each with routes -> controller -> service
//     imagekit/        signed image uploads
//     payments/        Razorpay orders, verification and the webhook
//
//   cd server && cp .env.example .env   (fill in keys)
//   npm start
import { createApp } from './app.js'
import { assertRequiredConfig, config } from './config/env.js'

assertRequiredConfig()

createApp().listen(config.port, () => {
  console.log(`API server on http://localhost:${config.port}`)
  console.log(`  ImageKit:  ready`)
  console.log(
    `  Razorpay:  ${config.paymentsReady ? 'ready' : 'not configured (needs Razorpay keys + Firebase service account)'}`,
  )
  console.log(
    `  Webhook:   ${config.razorpay.webhookSecret ? 'ready (POST /razorpay/webhook)' : 'no RAZORPAY_WEBHOOK_SECRET'}`,
  )
})
