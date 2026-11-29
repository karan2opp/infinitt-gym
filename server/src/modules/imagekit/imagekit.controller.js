import { createUploadAuth } from './imagekit.service.js'

export const uploadAuth = (_req, res) => {
  res.json(createUploadAuth())
}
