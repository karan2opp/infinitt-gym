import { Router } from 'express'
import { uploadAuth } from './imagekit.controller.js'

const router = Router()

// GET /auth  ->  { token, expire, signature }   (the frontend's VITE_IMAGEKIT_AUTH_URL points here)
router.get('/auth', uploadAuth)

export default router
