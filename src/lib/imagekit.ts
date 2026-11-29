const publicKey = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY as string
const authUrl = (import.meta.env.VITE_IMAGEKIT_AUTH_URL as string) || 'http://localhost:3001/auth'

const UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload'

// ImageKit uploads must be signed with the private key, so the signature comes from
// the tiny server in /server. The browser never sees the private key.
export async function uploadImage(file: File, folder = '/gym'): Promise<string> {
  const authRes = await fetch(authUrl)
  if (!authRes.ok) throw new Error('Could not reach the ImageKit auth server')
  const { token, expire, signature } = await authRes.json()

  const form = new FormData()
  form.append('file', file)
  form.append('fileName', file.name)
  form.append('publicKey', publicKey)
  form.append('signature', signature)
  form.append('expire', String(expire))
  form.append('token', token)
  form.append('folder', folder)
  form.append('useUniqueFileName', 'true')

  const res = await fetch(UPLOAD_URL, { method: 'POST', body: form })
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? 'Image upload failed')
  return (await res.json()).url as string
}

// ImageKit resizes on the fly via the `tr` query param.
export function resized(url: string, width = 600): string {
  if (!url || url.startsWith('/')) return url // local /public files aren't served by ImageKit
  return `${url}${url.includes('?') ? '&' : '?'}tr=w-${width}`
}
