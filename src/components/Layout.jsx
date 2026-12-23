import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from './Icons';

const NoticeContext = createContext(null);
export function useNotice() { return useContext(NoticeContext); }

export function Layout() {
  const { pathname } = useLocation();
  const [notice, setNotice] = useState('');
  const timer = useRef();
  const notify = useCallback(message => {
    clearTimeout(timer.current);
    setNotice(message);
    timer.current = setTimeout(() => setNotice(''), 4000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <NoticeContext.Provider value={notify}>
    <a className="skip-link" href="#main">본문으로 이동</a>
    <header className="site-header"><div className="header-inner">
      <Link to="/" className="brand"><span className="brand-mark"><Icon name="book" size={25}/></span><span>책갈피<small>READING ROOM</small></span></Link>
      <nav aria-label="주요 메뉴">
        <NavLink to="/" end><Icon name="home" size={18}/> 홈</NavLink>
        <NavLink to="/books"><Icon name="list" size={18}/> 기록 목록</NavLink>
        <NavLink to="/about"><Icon name="info" size={18}/> 소개</NavLink>
        <NavLink to="/books/new" className="nav-new"><Icon name="plus" size={18}/> 기록 추가</NavLink>
      </nav>
    </div></header>
    <main id="main" className="main-wrap"><div className="route-enter" key={pathname}><Outlet/></div></main>
    <footer className="site-footer"><div className="footer-inner"><strong>책갈피</strong><span>읽은 시간을 기록하는 공간</span></div></footer>
    {notice && <div className="toast" role="status"><Icon name="check" size={19}/>{notice}</div>}
  </NoticeContext.Provider>;
}
