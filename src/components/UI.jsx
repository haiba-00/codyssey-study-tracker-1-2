import { Link } from 'react-router-dom';
import { Icon } from './Icons';
import { formatDate } from '../lib/books';

export function Button({ children, variant = 'primary', ...props }) {
  return <button className={'button button--' + variant} {...props}>{children}</button>;
}
export function ActionLink({ to, children, variant = 'primary', icon }) {
  return <Link className={'button button--' + variant} to={to}>{icon && <Icon name={icon} size={18}/>} {children}</Link>;
}
export function PageHeading({ eyebrow, title, description, children }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>{children}</div>;
}
export function LoadingState({ label = '독서 기록을 불러오는 중입니다.' }) {
  return <div className="state-box" role="status"><span className="spinner" aria-hidden="true"/><p>{label}</p></div>;
}
export function ErrorState({ message, onRetry }) {
  return <div className="state-box state-error" role="alert"><strong>요청을 완료하지 못했습니다</strong><p>{message}</p>
    {onRetry && <Button variant="secondary" onClick={onRetry}>다시 시도</Button>}</div>;
}
export function EmptyState({ title = '아직 독서 기록이 없습니다.', description, children }) {
  return <div className="state-box"><span className="state-icon"><Icon name="book" size={25}/></span><strong>{title}</strong>
    {description && <p>{description}</p>}{children}</div>;
}
export function StatusBadge({ status }) { return <span className={'badge badge--' + (status === '완독' ? 'done' : status === '읽는 중' ? 'reading' : 'planned')}>{status}</span>; }
export function BookCard({ book }) {
  return <Link className="book-card" to={'/books/' + book.id}>
    <div className="card-top"><StatusBadge status={book.status}/><span className="date">{formatDate(book.updatedAt)}</span></div>
    <h3>{book.title}</h3><p className="muted">{book.author}</p>
    {book.reflection && <p className="excerpt">{book.reflection}</p>}
    <span className="card-arrow"><Icon name="arrow" size={19}/></span>
  </Link>;
}
export function BookList({ books }) {
  return <div className="book-grid">{books.map(book => <BookCard key={book.id} book={book}/>)}</div>;
}
export function SearchField({ value, onChange }) {
  return <label className="search-field"><Icon name="search" size={19}/><span className="sr-only">독서 기록 검색</span>
    <input type="search" placeholder="제목, 저자, 감상 검색" value={value} onChange={event => onChange(event.target.value)}/></label>;
}
export function StatusFilter({ value, options, onChange }) {
  return <div className="filters" aria-label="독서 상태 필터">{options.map(option =>
    <button key={option} type="button" className={value === option ? 'filter active' : 'filter'} aria-pressed={value === option}
      onClick={() => onChange(option)}>{option}</button>)}</div>;
}
export function Field({ label, id, error, hint, children }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{children}
    {error && <span id={id + '-error'} className="field-error" role="alert">{error}</span>}
    {hint && <small className="muted">{hint}</small>}</div>;
}
