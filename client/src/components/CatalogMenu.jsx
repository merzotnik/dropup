import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, DollarSign, Menu, Truck } from 'lucide-react';
import { useCatalog } from '../data/CatalogContext';
import '../styles/CatalogMenu.scss';
import CategoryIcon from './CategoryIcon';

const PRODUCTS_SHOWN = 10;
const PERKS = [
  { icon: Box, text: 'Власний склад' },
  { icon: Truck, text: 'Оперативні відправки' },
  { icon: DollarSign, text: 'Без вкладень і мінімалок' },
];
const categoryUrl = (name) => `/catalog?category=${encodeURIComponent(name)}`;

// Header catalog button with a wide dropdown: categories, their products and a highlight
export default function CatalogMenu() {
  const { categories, products } = useCatalog();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState('');

  const active = categories.find((category) => category.name === hovered) ?? categories[0];
  const inCategory = products
    .filter((product) => product.category === active?.name)
    .sort((a, b) => Number(!!b.hit) - Number(!!a.hit));
  const featured = inCategory.find((product) => product.image);
  const close = () => setOpen(false);

  return (
    <div
      className="catalog-menu"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={close}
      onFocus={() => setOpen(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <Link className="catalog-button" to="/catalog" aria-expanded={open} onClick={close}>
        <Menu size={17} /> Каталог товарів
      </Link>

      {open && active && (
        <div className="catalog-menu__panel">
          <div className="catalog-menu__aside">
            <p className="catalog-menu__heading">Категорії</p>
            <ul className="catalog-menu__list">
              {categories.map((category) => (
                <li key={category.name}>
                  <Link
                    className={`catalog-menu__category ${category.name === active.name ? 'catalog-menu__category--active' : ''}`}
                    to={categoryUrl(category.name)}
                    onMouseEnter={() => setHovered(category.name)}
                    onFocus={() => setHovered(category.name)}
                    onClick={close}
                  >
                    <span className="catalog-menu__icon" aria-hidden="true">
                      <CategoryIcon category={category.name} />
                    </span>
                    <b>{category.name}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="catalog-menu__card">
            <div className="catalog-menu__main">
              <p className="catalog-menu__heading">Товари: {active.name}</p>
              <ul className="catalog-menu__products">
                {inCategory.slice(0, PRODUCTS_SHOWN).map((product) => (
                  <li key={product.id}>
                    <Link
                      className="catalog-menu__product"
                      to={`/product/${product.slug}`}
                      title={product.name}
                      onClick={close}
                    >
                      {product.image ? (
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <CategoryIcon category={product.category} />
                      )}
                      <span className="catalog-menu__name">{product.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="catalog-menu__footer">
                <div>
                  <b>Потрібне щось інше?</b>
                  <small>Увесь асортимент категорії з цінами дропу</small>
                </div>
                <Link className="catalog-menu__all" to={categoryUrl(active.name)} onClick={close}>
                  Дивитись усі <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="catalog-menu__promo">
              {featured && (
                <Link to={`/product/${featured.slug}`} onClick={close}>
                  <img src={featured.image} alt={featured.name} />
                  <b>{featured.name}</b>
                  <strong>{featured.price.toLocaleString('uk-UA')} грн</strong>
                </Link>
              )}
              <ul>
                {PERKS.map(({ icon: Icon, text }) => (
                  <li key={text}>
                    <Icon size={14} aria-hidden="true" /> {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
