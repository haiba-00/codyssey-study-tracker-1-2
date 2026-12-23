import { useMemo, useState } from 'react';
import { useBooks } from '../hooks/useBooks';
import { filterBooks, STATUSES } from '../lib/books';
import { ActionLink, BookList, EmptyState, ErrorState, LoadingState, PageHeading, SearchField, StatusFilter } from '../components/UI';

export default function Books() {
  const { books, loading, error, retry } = useBooks();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('전체');
  const filtered = useMemo(() => filterBooks(books, query, status), [books, query, status]);
  function reset() { setQuery(''); setStatus('전체'); }
  return <>
    <PageHeading eyebrow="YOUR LIBRARY" title="독서 기록 목록" description="기록을 검색하고 독서 상태별로 살펴보세요.">
      <ActionLink to="/books/new" icon="plus">기록 추가</ActionLink>
    </PageHeading>
    <div className="toolbar panel"><SearchField value={query} onChange={setQuery}/>
      <StatusFilter value={status} options={['전체', ...STATUSES]} onChange={setStatus}/></div>
    {loading ? <LoadingState/> : error ? <ErrorState message={error} onRetry={retry}/> : <>
      <p className="result-count" aria-live="polite">총 {filtered.length}개의 기록</p>
      {filtered.length ? <BookList books={filtered}/> : books.length ?
        <EmptyState title="검색 결과가 없습니다." description="검색어나 분류를 바꿔 보세요.">
          <button className="button button--secondary" onClick={reset}>필터 초기화</button></EmptyState> :
        <EmptyState description="아직 등록된 책이 없습니다."><ActionLink to="/books/new" icon="plus">첫 기록 쓰기</ActionLink></EmptyState>}
    </>}
  </>;
}
