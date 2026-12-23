import { useBooks } from '../hooks/useBooks';
import { ActionLink, BookList, EmptyState, ErrorState, LoadingState } from '../components/UI';
import { Icon } from '../components/Icons';

export default function Home() {
  const { books, loading, error, retry } = useBooks();
  const completed = books.filter(book => book.status === '완독').length;
  const reading = books.filter(book => book.status === '읽는 중').length;
  return <>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">PERSONAL READING JOURNAL</p>
        <h1>읽은 시간을<br/>한 권씩 남기다.</h1>
        <p>책의 흐름과 마음에 남은 문장을 기록하는 나만의 독서 공간입니다.</p>
        <div className="hero-actions"><ActionLink to="/books/new" icon="plus">새 기록 쓰기</ActionLink>
          <ActionLink to="/books" variant="secondary" icon="arrow">기록 둘러보기</ActionLink></div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="art-sun"/><div className="art-shelf"/>
        <div className="art-book art-book--one"><i/><i/></div><div className="art-book art-book--two"><i/><i/></div>
        <div className="art-book art-book--three"><i/><i/></div><div className="art-book art-book--four"><i/><i/></div>
      </div>
    </section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">AT A GLANCE</p><h2>나의 독서 현황</h2></div></div>
      {loading ? <LoadingState/> : error ? <ErrorState message={error} onRetry={retry}/> : <>
        <div className="stats-grid">{[['전체 기록', books.length], ['읽는 중', reading], ['완독', completed]].map(([label, count], index) =>
          <div className={'stat stat--' + index} key={label}><span>{label}</span><strong>{count}<small>권</small></strong></div>)}</div>
        <div className="section"><div className="section-heading"><div><p className="eyebrow">RECENT ENTRIES</p><h2>최근 기록</h2></div>
          <ActionLink to="/books" variant="ghost" icon="arrow">전체 보기</ActionLink></div>
          {books.length ? <BookList books={books.slice(0, 3)}/> :
            <EmptyState description="첫 번째 책을 등록하고 독서 여정을 시작해 보세요."><ActionLink to="/books/new" icon="plus">첫 기록 쓰기</ActionLink></EmptyState>}
        </div>
      </>}
    </section>
  </>;
}
