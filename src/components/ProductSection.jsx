import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard.jsx';

export default function ProductSection({
  title,
  subtitle,
  products,
  favorites,
  onToggleFavorite,
  onAddToCart,
  compact = false,
  activeCategory,
  search,
  onResetFilters,
}) {
  const sectionId = title.includes('Хіти') ? 'hits' : 'new';
  return (
    <section className="section product-section" id={sectionId}>
      <div className="section-heading section-heading--products">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {!compact && (
          <div className="product-tabs">
            <button className="active">Усі</button>
            <button>Кухня</button>
            <button>Дім</button>
            <button>Електроніка</button>
            <button>Дитячі</button>
            <button>Сезонні</button>
          </div>
        )}
        {compact && (
          <a href="#new">
            Дивитись всі хіти <ArrowRight size={14} />
          </a>
        )}
      </div>
      {(activeCategory !== 'Усі' || search) && !compact && (
        <div className="filter-note">
          Фільтр: {activeCategory !== 'Усі' ? activeCategory : 'усі категорії'}
          {search ? ` · пошук «${search}»` : ''}
          <button onClick={onResetFilters}>Скинути</button>
        </div>
      )}
      {products.length ? (
        <div className={`products-grid ${compact ? 'products-grid--six' : ''}`}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              favorite={favorites.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          За цим запитом товарів не знайдено.{' '}
          <button onClick={onResetFilters}>Скинути фільтри</button>
        </div>
      )}
      {!compact && (
        <button className="show-more">
          Показати ще 24 товари <ArrowDown size={15} />
        </button>
      )}
    </section>
  );
}
