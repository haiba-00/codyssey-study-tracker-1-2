import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, connectAuthEmulator, signInAnonymously } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, collection, addDoc, doc, getDocFromServer,
  getDocsFromServer, updateDoc, deleteDoc, serverTimestamp, terminate } from 'firebase/firestore';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  throw new Error('Run through the Firebase Emulator Suite.');
}
const clients = [];
function client(name) {
  const app = initializeApp({ projectId: 'demo-codyssey-reading', apiKey: 'demo-key',
    authDomain: 'demo-codyssey-reading.firebaseapp.com', appId: 'demo-app' }, name);
  const auth = initializeAuth(app, { persistence: inMemoryPersistence });
  connectAuthEmulator(auth, 'http://' + process.env.FIREBASE_AUTH_EMULATOR_HOST, { disableWarnings: true });
  const db = getFirestore(app);
  const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
  connectFirestoreEmulator(db, host, Number(port));
  clients.push({ app, db });
  return { auth, db };
}
after(async () => {
  await Promise.all(clients.map(async ({ app, db }) => { await terminate(db); await deleteApp(app); }));
});

test('원격 규칙을 적용한 등록 조회 수정 삭제와 접근 거부', async () => {
  const owner = client('owner');
  const other = client('other');
  const { user } = await signInAnonymously(owner.auth);
  await signInAnonymously(other.auth);
  const books = collection(owner.db, 'users', user.uid, 'books');
  const data = { title: '어린 왕자', author: '생텍쥐페리', status: '완독', reflection: '다시 읽기',
    rating: 5, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  assert.equal((await getDocsFromServer(books)).size, 0);
  const ref = await addDoc(books, data);
  assert.equal((await getDocFromServer(ref)).data().title, '어린 왕자');
  assert.equal((await getDocsFromServer(books)).size, 1);
  const forbidden = doc(other.db, 'users', user.uid, 'books', ref.id);
  await assert.rejects(getDocFromServer(forbidden), { code: 'permission-denied' });
  await assert.rejects(updateDoc(forbidden, { title: '침입', updatedAt: serverTimestamp() }), { code: 'permission-denied' });
  await assert.rejects(addDoc(books, { ...data, rating: 8 }), { code: 'permission-denied' });
  await updateDoc(ref, { title: '수정한 제목', updatedAt: serverTimestamp() });
  assert.equal((await getDocFromServer(ref)).data().title, '수정한 제목');
  await deleteDoc(ref);
  assert.equal((await getDocFromServer(ref)).exists(), false);
  assert.equal((await getDocsFromServer(books)).size, 0);
});
