import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Banknote, BarChart3, Box, FolderTree, Handshake, House, Image, LayoutGrid, Menu,
  PackagePlus, Search, ShoppingCart, UserRound, Users, X,
} from 'lucide-react';
import logo from '../assets/logo.PNG';
import { ROLE_LABELS, can, sectionsFor } from './access';
import { money } from './helpers';

const ICONS = {
  dashboard: House, orders: Box, catalog: LayoutGrid, products: PackagePlus,
  categories: FolderTree, banners: Image, statistics: BarChart3, finance: Banknote,
  users: Users, partners: Handshake,
};

export default function CabinetLayout({
  demo,
  viewer, title, cartTotal, onCartOpen, onAccountOpen, roleSwitcher, children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const searchTarget = ['catalog', 'products'].find((key) => can(viewer, key));

  useEffect(() => setMenuOpen(false), [pathname]);

  const search = (event) => {
    event.preventDefault();
    navigate(`/cabinet/${searchTarget}?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="cabinet">
      <aside className={`cabinet__sidebar ${menuOpen ? 'cabinet__sidebar--open' : ''}`}>
        <div className="cabinet__brand">
          <Link to="/" aria-label="DropUp — на головну">
            <img src={logo} alt="DropUp" />
          </Link>
          <button
            type="button"
            className="cabinet__close"
            aria-label="Закрити меню"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="cabinet__nav" aria-label="Меню кабінету">
          {sectionsFor(viewer).map((section) => {
            const Icon = ICONS[section.key];
            return (
              <NavLink
                key={section.key}
                to={section.path}
                end={section.key === 'dashboard'}
                className={({ isActive }) =>
                  `cabinet__link ${isActive ? 'cabinet__link--active' : ''}`
                }
              >
                <Icon size={18} aria-hidden="true" />
                {section.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="cabinet__bottom">
          {roleSwitcher}
          <Link className="cabinet__shop" to="/">
            » В магазин
          </Link>
          <button type="button" className="cabinet__user" onClick={onAccountOpen}>
            <UserRound size={22} aria-hidden="true" />
            <span>
              <b>{viewer.name}</b>
              <small>{ROLE_LABELS[viewer.role]}</small>
            </span>
          </button>
        </div>
      </aside>
      {menuOpen && (
        <button
          type="button"
          className="cabinet__backdrop"
          aria-label="Закрити меню"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="cabinet__main">
        <header className="cabinet__topbar">
          <button
            type="button"
            className="cabinet__burger"
            aria-label="Відкрити меню"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={22} />
          </button>
          <h1 className="cabinet__title">{title}</h1>
          {searchTarget && (
            <form className="cabinet__search" role="search" onSubmit={search}>
              <Search size={17} aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Шукати товар"
                aria-label="Шукати товар"
              />
            </form>
          )}
          {demo && <span className="cabinet__demo">Демо-дані</span>}
          {can(viewer, 'catalog') && (
            <button type="button" className="cabinet__cart" onClick={onCartOpen}>
              <ShoppingCart size={17} aria-hidden="true" />
              {money(cartTotal)}
            </button>
          )}
        </header>
        <main className="cabinet__content">{children}</main>
      </div>
    </div>
  );
}
