import { auth } from './firebase'

const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:3001'

// Calls our API server. The server learns who is asking from the Firebase ID token, not from anything in the body.
export async function api<T>(method: 'POST' | 'DELETE', path: string, body?: unknown): Promise<T> {
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new Error('Please log in first')
  let res: Response
  try {
    res = await fetch(`${apiUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the API server. Is `npm start` running in /server?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Request failed')
  return data as T
}
