import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard.jsx';

const INITIAL_COUNT = 12;
const LOAD_STEP = 24;

// Ukrainian plural form: 1 товар, 2 товари, 5 товарів
const pluralize = (n) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'товар';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товари';
  return 'товарів';
};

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
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  // Start from the first page again whenever the filters change
  useEffect(() => {
    setVisibleCount(INITIAL_COUNT);
  }, [activeCategory, search]);

  const visibleProducts = compact ? products : products.slice(0, visibleCount);
  const remaining = products.length - visibleProducts.length;
  const sectionId = title.includes('Хіти') ? 'hits' : 'new';
  return (
    <section className="section product-section" id={sectionId}>
      <div className="section-heading section-heading--products">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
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
          {visibleProducts.map((product) => (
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
      {!compact && remaining > 0 && (
        <button
          className="show-more"
          type="button"
          onClick={() => setVisibleCount((count) => count + LOAD_STEP)}
        >
          Показати ще {Math.min(LOAD_STEP, remaining)} {pluralize(Math.min(LOAD_STEP, remaining))}{' '}
          <ArrowDown size={15} />
        </button>
      )}
    </section>
  );
}
