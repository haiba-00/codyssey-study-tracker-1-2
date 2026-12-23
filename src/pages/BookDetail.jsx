import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useBook } from '../hooks/useBooks';
import { deleteBook } from '../lib/bookRepository';
import { formatDate } from '../lib/books';
import { requestMessage } from '../lib/firebase';
import { useNotice } from '../components/Layout';
import { ActionLink, Button, EmptyState, ErrorState, LoadingState, PageHeading, StatusBadge } from '../components/UI';

export default function BookDetail() {
  const { id } = useParams();
  const { book, loading, error, retry } = useBook(id);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const navigate = useNavigate();
  const notify = useNotice();
  async function remove() {
    if (busy) return;
    setBusy(true); setFailure('');
    try { await deleteBook(id); notify('기록을 삭제했습니다.'); navigate('/books'); }
    catch (err) { setFailure(requestMessage(err)); }
    finally { setBusy(false); }
  }
  if (loading) return <LoadingState/>;
  if (error) return <ErrorState message={error} onRetry={retry}/>;
  if (!book) return <EmptyState title="기록을 찾을 수 없습니다." description="삭제되었거나 주소가 올바르지 않습니다.">
    <ActionLink to="/books" variant="secondary">목록으로</ActionLink></EmptyState>;
  return <>
    <PageHeading eyebrow="ENTRY DETAIL" title="독서 기록 상세">
      <ActionLink to="/books" variant="secondary">목록으로</ActionLink>
    </PageHeading>
    <article className="panel detail-panel"><div className="card-top"><StatusBadge status={book.status}/>
      <span className="date">수정일 {formatDate(book.updatedAt)}</span></div>
      <h2>{book.title}</h2><p className="muted">저자 {book.author}</p>
      {book.rating > 0 && <p className="rating">★ {book.rating} / 5</p>}
      <div className="reflection"><h3>감상</h3><p>{book.reflection || '작성된 감상이 없습니다.'}</p></div>
      <div className="form-actions"><ActionLink to={'/books/' + id + '/edit'} icon="edit">수정하기</ActionLink>
        <Button variant="danger" onClick={() => setConfirming(true)} disabled={busy}>삭제하기</Button></div>
      {confirming && <div className="confirm-box" role="alert"><strong>이 기록을 삭제할까요?</strong><p>삭제한 기록은 복구할 수 없습니다.</p>
        <div className="form-actions"><Button variant="secondary" disabled={busy} onClick={() => setConfirming(false)}>취소</Button>
          <Button variant="danger" disabled={busy} onClick={remove}>{busy ? '삭제 중…' : '삭제 확인'}</Button></div></div>}
      {failure && <p className="field-error" role="alert">{failure}</p>}
    </article>
  </>;
}
