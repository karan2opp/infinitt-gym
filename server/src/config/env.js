// The single place that reads process.env. Everything else imports `config`.
const {
  IMAGEKIT_PRIVATE_KEY,
  RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET,
  FIREBASE_PROJECT_ID,
  FIREBASE_SERVICE_ACCOUNT,
  GOOGLE_APPLICATION_CREDENTIALS,
  FIRESTORE_EMULATOR_HOST,
  PORT = 3001,
  ALLOWED_ORIGIN = 'http://localhost:5173',
} = process.env

// Writing memberships needs admin access to Firestore: a service account (JSON in an env var, or a file path),
// or the local emulator.
const firebaseAdminReady = Boolean(
  FIREBASE_PROJECT_ID && (FIREBASE_SERVICE_ACCOUNT || GOOGLE_APPLICATION_CREDENTIALS || FIRESTORE_EMULATOR_HOST),
)

export const config = Object.freeze({
  port: Number(PORT),
  allowedOrigin: ALLOWED_ORIGIN,
  imagekit: { privateKey: IMAGEKIT_PRIVATE_KEY },
  razorpay: {
    keyId: RAZORPAY_KEY_ID,
    keySecret: RAZORPAY_KEY_SECRET,
    webhookSecret: RAZORPAY_WEBHOOK_SECRET,
  },
  firebase: { projectId: FIREBASE_PROJECT_ID, serviceAccount: FIREBASE_SERVICE_ACCOUNT },
  firebaseAdminReady,
  paymentsReady: Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET && firebaseAdminReady),
})

export function assertRequiredConfig() {
  if (!config.imagekit.privateKey) {
    console.error('Missing IMAGEKIT_PRIVATE_KEY (see server/.env.example)')
    process.exit(1)
  }
}
