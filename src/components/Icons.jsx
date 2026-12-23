const paths = {
  book: <><path d="M4 5.5c3-1 5.6-.7 8 1.1 2.4-1.8 5-2.1 8-1.1v13c-3-1-5.6-.7-8 1.1-2.4-1.8-5-2.1-8-1.1z"/><path d="M12 6.6v13"/></>,
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/></>,
  list: <><path d="M9 6h12M9 12h12M9 18h12"/><path d="M3 6h2M3 12h2M3 18h2"/></>,
  plus: <><path d="M12 4v16M4 12h16"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  edit: <><path d="m4 20 4-.8L20 7l-3-3L5 16zM14 7l3 3"/></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 10v7M14 10v7"/></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>,
  check: <path d="m4 12 5 5L20 6"/>
};
export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
