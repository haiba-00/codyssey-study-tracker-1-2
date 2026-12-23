import { useNavigate, useParams } from 'react-router-dom';
import { useBook } from '../hooks/useBooks';
import { createBook, updateBook } from '../lib/bookRepository';
import { useNotice } from '../components/Layout';
import { BookForm } from '../components/BookForm';
import { ActionLink, EmptyState, ErrorState, LoadingState, PageHeading } from '../components/UI';

export function NewBook() {
  const navigate = useNavigate();
  const notify = useNotice();
  async function save(values) {
    const id = await createBook(values);
    notify('새 독서 기록을 저장했습니다.');
    navigate('/books/' + id);
  }
  return <><PageHeading eyebrow="NEW ENTRY" title="새 독서 기록" description="책 정보와 감상을 입력해 주세요."/>
    <BookForm onSubmit={save} onCancel={() => navigate('/books')}/></>;
}
export function EditBook() {
  const { id } = useParams();
  const { book, loading, error, retry } = useBook(id);
  const navigate = useNavigate();
  const notify = useNotice();
  async function save(values) {
    await updateBook(id, values);
    notify('독서 기록을 수정했습니다.');
    navigate('/books/' + id);
  }
  if (loading) return <LoadingState/>;
  if (error) return <ErrorState message={error} onRetry={retry}/>;
  if (!book) return <EmptyState title="기록을 찾을 수 없습니다."><ActionLink to="/books" variant="secondary">목록으로</ActionLink></EmptyState>;
  return <><PageHeading eyebrow="EDIT ENTRY" title="독서 기록 수정" description="기록을 수정한 뒤 저장해 주세요."/>
    <BookForm key={id} initial={book} onSubmit={save} onCancel={() => navigate('/books/' + id)}/></>;
}
