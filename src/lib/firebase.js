import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
export const configured = Object.values(config).every(Boolean);
const app = configured ? initializeApp(config) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

if (app && import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

let session;
export function ensureSession() {
  if (!auth) return Promise.reject(Object.assign(new Error('Firebase 설정이 없습니다.'), { code: 'config/missing' }));
  if (!session) {
    session = new Promise((resolve, reject) => {
      const stop = onAuthStateChanged(auth, user => {
        stop();
        if (user) resolve(user);
        else signInAnonymously(auth).then(result => resolve(result.user), reject);
      }, reject);
    }).catch(error => { session = undefined; throw error; });
  }
  return session;
}

export function requestMessage(error) {
  if (error?.code === 'config/missing') return 'Firebase 설정이 없습니다. README의 환경변수 설정을 확인해 주세요.';
  if (error?.code === 'auth/operation-not-allowed') return 'Firebase 익명 로그인을 활성화해 주세요.';
  if (error?.code?.includes('permission-denied')) return '데이터 접근 권한이 없습니다. 다시 시도해 주세요.';
  if (error?.code?.includes('unavailable') || !navigator.onLine) return '인터넷 연결을 확인한 후 다시 시도해 주세요.';
  return '요청에 실패했습니다. 잠시 후 다시 시도해 주세요.';
}

export function requireOnline() {
  if (!navigator.onLine) throw Object.assign(new Error('오프라인'), { code: 'unavailable' });
}
