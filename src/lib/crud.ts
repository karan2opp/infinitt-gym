import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore'
import { db } from './firebase'

// Thin write helpers; reads go through the live `useCollection` hook.
export function crud<T extends { id: string }>(name: string) {
  return {
    create: (data: Omit<T, 'id'>) => addDoc(collection(db, name), data as DocumentData),
    update: (id: string, data: Partial<Omit<T, 'id'>>) =>
      updateDoc(doc(db, name, id), data as DocumentData),
    remove: (id: string) => deleteDoc(doc(db, name, id)),
  }
}
