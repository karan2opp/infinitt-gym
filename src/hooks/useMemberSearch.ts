import type { AppUser } from '../types'
import { usePrefixSearch } from './usePrefixSearch'

export type Member = AppUser & { id: string }

/**
 * Members whose name or email starts with the term. Needs the (role, name) and (role, email) indexes in
 * firestore.indexes.json.
 */
export const useMemberSearch = (term: string) =>
  usePrefixSearch<Member>('users', term, ['name', 'email'], { equals: { field: 'role', value: 'member' } })
