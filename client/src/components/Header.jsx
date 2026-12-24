import { Heart, UserRound, ShoppingCart, Menu } from 'lucide-react';
import CatalogMenu from './CatalogMenu';
import { Link } from 'react-router-dom';
import SearchBox from './SearchBox';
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
          <CatalogMenu />
          <SearchBox search={search} onSearchChange={onSearchChange} />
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
      </header>
    </>
  );
}
