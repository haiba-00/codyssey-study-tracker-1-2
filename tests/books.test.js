import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_BOOK, STATUSES, filterBooks, formatDate, normalizeBook, validateBook } from '../src/lib/books.js';

const book = { title: '어린 왕자', author: '생텍쥐페리', status: '완독', reflection: '다시 읽고 싶은 책', rating: 5 };
test('빈 필수값을 각각 안내한다', () => {
  assert.deepEqual(Object.keys(validateBook(EMPTY_BOOK)).sort(), ['author', 'title']);
  assert.deepEqual(validateBook(book), {});
});
test('길이, 상태, 별점의 범위를 검증한다', () => {
  const errors = validateBook({ ...book, title: '가'.repeat(81), author: '가'.repeat(61),
    reflection: '가'.repeat(3001), status: '잘못된 상태', rating: 6 });
  assert.deepEqual(Object.keys(errors).sort(), ['author', 'rating', 'reflection', 'status', 'title']);
  for (const status of STATUSES) assert.deepEqual(validateBook({ ...book, status, rating: 0 }), {});
  assert.ok(validateBook({ ...book, rating: 2.5 }).rating);
});
test('저장 전 앞뒤 공백을 제거한다', () => {
  assert.deepEqual(normalizeBook({ ...book, title: ' 어린 왕자 ', author: ' 생텍쥐페리 ', reflection: ' 감상 ' }),
    { ...book, reflection: '감상' });
});
test('검색과 상태 필터를 함께 적용한다', () => {
  const books = [book, { ...book, title: '다른 책', status: '읽는 중', author: 'Kim' }];
  assert.equal(filterBooks(books, '왕자', '완독').length, 1);
  assert.equal(filterBooks(books, 'kim', '읽는 중').length, 1);
  assert.equal(filterBooks(books, '왕자', '읽는 중').length, 0);
  assert.equal(filterBooks(books, '감상', '전체').length, 0);
  assert.equal(filterBooks(books, '다시 읽고', '전체').length, 2);
});
test('Firestore 타임스탬프와 누락 날짜를 처리한다', () => {
  assert.equal(formatDate(null), '방금 전');
  assert.equal(formatDate('not-a-date'), '날짜 없음');
  assert.equal(formatDate({ toDate: () => new Date(2025, 0, 15) }), formatDate(new Date(2025, 0, 15)));
});
