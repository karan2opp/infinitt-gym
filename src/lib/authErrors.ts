// Firebase auth errors carry a `code` like "auth/invalid-credential"; turn the common ones into plain sentences.
export function friendlyAuthError(e: unknown) {
  const code = (e as { code?: string }).code ?? ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'Incorrect email or password.'
  if (code.includes('email-already-in-use')) return 'An account with this email already exists.'
  if (code.includes('weak-password')) return 'Password must be at least 6 characters.'
  if (code.includes('invalid-email')) return 'Enter a valid email address.'
  if (code.includes('too-many-requests')) return 'Too many attempts. Please try again in a few minutes.'
  if (code.includes('expired-action-code') || code.includes('invalid-action-code'))
    return 'This link has expired or was already used. Request a new one.'
  if (code.includes('unauthorized-continue-uri'))
    return "This site's domain isn't authorised in Firebase (Authentication → Settings → Authorized domains)."
  return e instanceof Error ? e.message : 'Something went wrong.'
}
