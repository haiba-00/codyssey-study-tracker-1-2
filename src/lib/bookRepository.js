import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db, ensureSession, requireOnline } from './firebase';
import { normalizeBook, validateBook } from './books';

function checked(values) {
  const errors = validateBook(values);
  if (Object.keys(errors).length) throw Object.assign(new Error('입력값을 확인해 주세요.'), { code: 'validation' });
  return normalizeBook(values);
}

export async function createBook(values) {
  requireOnline();
  const data = checked(values);
  const user = await ensureSession();
  const result = await addDoc(collection(db, 'users', user.uid, 'books'), {
    ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  });
  return result.id;
}
export async function updateBook(id, values) {
  requireOnline();
  const data = checked(values);
  const user = await ensureSession();
  await updateDoc(doc(db, 'users', user.uid, 'books', id), { ...data, updatedAt: serverTimestamp() });
}
export async function deleteBook(id) {
  requireOnline();
  const user = await ensureSession();
  await deleteDoc(doc(db, 'users', user.uid, 'books', id));
}
