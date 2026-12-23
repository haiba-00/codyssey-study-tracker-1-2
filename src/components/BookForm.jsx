import { useState } from 'react';
import { EMPTY_BOOK, STATUSES, validateBook } from '../lib/books';
import { requestMessage } from '../lib/firebase';
import { Button, Field, StatusBadge } from './UI';

export function BookForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial ? {
    title: initial.title, author: initial.author, status: initial.status, reflection: initial.reflection, rating: initial.rating
  } : { ...EMPTY_BOOK });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  function change(event) {
    const { name, value } = event.target;
    setValues(previous => ({ ...previous, [name]: name === 'rating' ? Number(value) : value }));
    setErrors(previous => ({ ...previous, [name]: '' }));
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const next = validateBook(values);
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(Object.keys(next)[0])?.focus();
      return;
    }
    setBusy(true); setFailure('');
    try { await onSubmit(values); }
    catch (error) { setFailure(requestMessage(error)); }
    finally { setBusy(false); }
  }
  const invalid = name => ({ 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? name + '-error' : undefined });
  return <div className="editor-grid"><form className="panel form-panel" onSubmit={submit} noValidate>
    <Field label="책 제목 *" id="title" error={errors.title} hint="최대 80자">
      <input id="title" name="title" value={values.title} onChange={change} maxLength={80} placeholder="예: 어린 왕자" {...invalid('title')}/>
    </Field>
    <Field label="저자 *" id="author" error={errors.author} hint="최대 60자">
      <input id="author" name="author" value={values.author} onChange={change} maxLength={60} placeholder="저자 이름" {...invalid('author')}/>
    </Field>
    <div className="field-row">
      <Field label="독서 상태" id="status" error={errors.status}>
        <select id="status" name="status" value={values.status} onChange={change} {...invalid('status')}>
          {STATUSES.map(status => <option key={status}>{status}</option>)}
        </select>
      </Field>
      <Field label="별점" id="rating" error={errors.rating}>
        <select id="rating" name="rating" value={values.rating} onChange={change} {...invalid('rating')}>
          {[0, 1, 2, 3, 4, 5].map(rating => <option key={rating} value={rating}>{rating ? rating + '점' : '미평가'}</option>)}
        </select>
      </Field>
    </div>
    <Field label="감상" id="reflection" error={errors.reflection} hint={values.reflection.length + ' / 3,000자'}>
      <textarea id="reflection" name="reflection" value={values.reflection} onChange={change} maxLength={3000} rows={7} placeholder="기억에 남는 문장이나 생각을 적어 보세요." {...invalid('reflection')}/>
    </Field>
    {failure && <p className="field-error" role="alert">{failure}</p>}
    <div className="form-actions"><Button type="button" variant="secondary" disabled={busy} onClick={onCancel}>취소</Button>
      <Button type="submit" disabled={busy}>{busy ? '저장 중…' : '저장하기'}</Button></div>
  </form>
  <aside className="preview panel"><p className="eyebrow">LIVE PREVIEW</p><h2>기록 미리보기</h2>
    <StatusBadge status={values.status}/><h3>{values.title.trim() || '책 제목'}</h3><p className="muted">{values.author.trim() || '저자 이름'}</p>
    {values.rating > 0 && <p className="rating">★ {values.rating} / 5</p>}
    <p className="preview-reflection">{values.reflection || '감상을 입력하면 여기에 표시됩니다.'}</p>
  </aside></div>;
}
