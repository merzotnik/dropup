import { Search, Heart, UserRound, ShoppingCart, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../data/CatalogContext';
import logo from '../assets/logo.PNG';

export default function Header({
  cartCount,
  search,
  onSearchChange,
  onCartOpen,
  favoritesCount = 0,
  onFavoritesOpen,
  onAccountOpen,
  user,
}) {
  const { categories } = useCatalog();

  return (
    <>
      {/* Верхня сервісна смуга: місто, інформаційні посилання та контакти. */}
      {/* <div className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__left">
            <span>📍 Одеса</span>
            <a href="#delivery">Доставка і оплата</a>
            <a href="#returns">Повернення</a>
            <a href="#how">Як працювати з дропом</a>
            <a href="#blog">Блог</a>
            <a href="#contacts">Контакти</a>
          </div>
          <div className="topbar__right">
            <span>🇺🇦 Сьогоднішня відправка — замовляйте до 16:00</span>
            <span>+38 (0XX) XXX-XX-XX</span>
            <span className="lang">UA EN</span>
          </div>
        </div>
      </div> */}

      {/* Основна шапка сайту. Пошук зараз фільтрує локальні демо-товари. */}
      <header className="header">
        <div className="container header__main">
          <Link className="brand" to="/" aria-label="DropUp — на головну">
            <img src={logo} className="brand__mark" alt="DropUp" />
          </Link>
          <div className="catalog-menu">
            <Link className="catalog-button" to="/catalog">
              <Menu size={17} /> Каталог товарів
            </Link>
            <ul className="catalog-menu__list">
              {categories.map((category) => (
                <li key={category.name}>
                  <Link to={`/catalog?category=${encodeURIComponent(category.name)}`}>
                    <span>{category.icon}</span> {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="searchbar">
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Пошук серед 12 000+ товарів..."
              aria-label="Пошук товарів"
            />
            <button className="searchbar__submit" aria-label="Знайти">
              <Search size={17} /> Знайти
            </button>
          </div>
          <div className="header__actions">
            <button className="header-action" type="button" onClick={onFavoritesOpen}>
              <span className="action-icon">
                <Heart size={19} />
                {favoritesCount > 0 && <i>{favoritesCount}</i>}
              </span>
              <small>Обране</small>
            </button>
            <button
              className="header-action header-action--account"
              type="button"
              onClick={onAccountOpen}
            >
              <UserRound size={20} />
              <small>{user ? user.name.split(' ')[0] : 'Кабінет'}</small>
            </button>
            <button className="header-action" type="button" onClick={onCartOpen}>
              <span className="action-icon">
                <ShoppingCart size={19} />
                {cartCount > 0 && <i>{cartCount}</i>}
              </span>
              <small>Кошик</small>
            </button>
            <button className="mobile-menu">
              <Menu />
            </button>
          </div>
        </div>
        <nav className="container nav">
          <a className="nav__sale" href="#products">
            🔥 Акції
          </a>
          <a href="#new">Новинки</a>
          <a href="#hits">Хіти продажів</a>
          <a href="#categories">Техніка для кухні</a>
          <a href="#categories">Товари для дому</a>
          <a href="#categories">Електроніка</a>
          <a href="#categories">Ліхтарі та павербанки</a>
          <a href="#categories">Дитячі товари</a>
          <a className="nav__download" href="#download">
            ⬇ Вивантаження XML / YML
          </a>
        </nav>
      </header>
    </>
  );
}
