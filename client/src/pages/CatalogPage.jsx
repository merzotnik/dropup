import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { useCatalog } from '../data/CatalogContext';
import '../styles/CatalogPage.scss';
import { LayoutGrid } from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon';

// Popular first: hits, then the highest margin
const byPopularity = (a, b) => Number(!!b.hit) - Number(!!a.hit) || b.margin - a.margin;

export default function CatalogPage({ cartCount, onCartOpen, favorites, onToggleFavorite: toggleFavorite, onFavoritesOpen, user, onAccountOpen }) {
  const { products, categories, loading, error } = useCatalog();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [search, setSearch] = useState(urlQuery);
  useEffect(() => setSearch(urlQuery), [urlQuery]);

  const activeCategory = searchParams.get('category') ?? '';
  const isKnownCategory = categories.some((category) => category.name === activeCategory);
  const selected = isKnownCategory ? activeCategory : '';

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products
      .filter((product) => !selected || product.category === selected)
      .filter((product) => !query || `${product.name} ${product.category}`.toLowerCase().includes(query))
      .sort(byPopularity);
  }, [products, selected, search]);

  return (
    <>
      <Header cartCount={cartCount} search={search} onSearchChange={setSearch} onCartOpen={onCartOpen}
        favoritesCount={favorites.length}
        onFavoritesOpen={onFavoritesOpen}
      user={user}
      onAccountOpen={onAccountOpen}
      />
      <main className="page-shell catalog-page">
        <nav className="catalog-page__crumbs" aria-label="Навігація">
          <Link to="/">Головна</Link>
          <span>/</span>
          <span>Каталог</span>
          {selected && (
            <>
              <span>/</span>
              <span>{selected}</span>
            </>
          )}
        </nav>

        <div className="catalog-page__layout">
          <aside className="catalog-sidebar" aria-label="Категорії">
            <h2>Каталог</h2>
            <ul>
              <li>
                <Link className={!selected ? 'is-active' : ''} to="/catalog">
                  <span>
                    <LayoutGrid size={18} aria-hidden="true" />
                  </span>
                  Усі категорії
                  <small>{products.length}</small>
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.name}>
                  <Link
                    className={selected === category.name ? 'is-active' : ''}
                    to={`/catalog?category=${encodeURIComponent(category.name)}`}
                  >
                    <span>
                      <CategoryIcon category={category.name} />
                    </span>
                    {category.name}
                    <small>{products.filter((item) => item.category === category.name).length}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>

          <section className="catalog-page__content">
            <h1>{selected || 'Популярні товари'}</h1>
            <p className="catalog-page__found">
              {selected ? 'Знайдено' : 'Зі всіх категорій · знайдено'} {visibleProducts.length}
            </p>
            {loading ? (
              <div className="empty-state">Завантаження…</div>
            ) : error ? (
              <div className="empty-state">Не вдалося завантажити товари.</div>
            ) : visibleProducts.length ? (
              <div className="catalog-page__grid">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    favorite={favorites.includes(product.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">Товарів не знайдено.</div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
