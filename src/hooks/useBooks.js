import { useCallback, useEffect, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db, ensureSession, requestMessage } from '../lib/firebase';

// Only server-confirmed snapshots are displayed as successful remote reads.
function useRemoteBooks(id, detail) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ loading: true, error: '', books: [], book: null });
  const retry = useCallback(() => setAttempt(value => value + 1), []);
  useEffect(() => {
    let active = true;
    let unsubscribe;
    let timer;
    setState({ loading: true, error: '', books: [], book: null });
    const fail = error => {
      if (!active) return;
      active = false;
      clearTimeout(timer);
      unsubscribe?.();
      setState({ loading: false, error: requestMessage(error), books: [], book: null });
    };
    timer = setTimeout(() => fail({ code: 'unavailable' }), 15000);
    if (detail && !id) {
      clearTimeout(timer);
      setState({ loading: false, error: '', books: [], book: null });
      return () => { active = false; };
    }
    ensureSession().then(user => {
      if (!active) return;
      const target = detail
        ? doc(db, 'users', user.uid, 'books', id)
        : query(collection(db, 'users', user.uid, 'books'), orderBy('updatedAt', 'desc'));
      unsubscribe = onSnapshot(target, { includeMetadataChanges: true }, snapshot => {
        if (!active || snapshot.metadata.fromCache) return;
        clearTimeout(timer);
        if (detail) {
          setState({ loading: false, error: '', books: [], book: snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null });
        } else {
          setState({ loading: false, error: '', books: snapshot.docs.map(item => ({ ...item.data(), id: item.id })), book: null });
        }
      }, fail);
    }).catch(fail);
    return () => { active = false; clearTimeout(timer); unsubscribe?.(); };
  }, [id, detail, attempt]);
  return { ...state, retry };
}
export function useBooks() { return useRemoteBooks(undefined, false); }
export function useBook(id) { return useRemoteBooks(id, true); }
