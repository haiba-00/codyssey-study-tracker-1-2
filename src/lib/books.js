export const STATUSES = ['읽을 예정', '읽는 중', '완독'];
export const EMPTY_BOOK = { title: '', author: '', status: '읽을 예정', reflection: '', rating: 0 };

export function validateBook(book) {
  const errors = {};
  if (!book.title.trim()) errors.title = '책 제목을 입력해 주세요.';
  else if (book.title.trim().length > 80) errors.title = '제목은 80자 이하여야 합니다.';
  if (!book.author.trim()) errors.author = '저자를 입력해 주세요.';
  else if (book.author.trim().length > 60) errors.author = '저자는 60자 이하여야 합니다.';
  if (!STATUSES.includes(book.status)) errors.status = '독서 상태를 선택해 주세요.';
  if (book.reflection.trim().length > 3000) errors.reflection = '감상은 3,000자 이하여야 합니다.';
  if (!Number.isInteger(book.rating) || book.rating < 0 || book.rating > 5) errors.rating = '별점은 0~5 사이여야 합니다.';
  return errors;
}

export function normalizeBook(book) {
  return { title: book.title.trim(), author: book.author.trim(), status: book.status,
    reflection: book.reflection.trim(), rating: Number(book.rating) };
}

export function filterBooks(books, query = '', status = '전체') {
  const term = query.trim().toLocaleLowerCase('ko');
  return books.filter(book => (status === '전체' || book.status === status) &&
    (!term || [book.title, book.author, book.reflection].some(value => value.toLocaleLowerCase('ko').includes(term))));
}

export function formatDate(value) {
  if (!value) return '방금 전';
  const date = typeof value.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? '날짜 없음' : new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
