import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCatalog } from '../data/CatalogContext';
import '../styles/ProductPage.scss';

/**
 * Універсальна сторінка товару.
 * Використання: <ProductPage products={products} onAddToCart={fn} cartCount={n} />
 *
 * Підтримувані поля товару:
 * id, slug, title або name, price, suggestedPrice / retailPrice / oldPrice,
 * image або images[], icon (емодзі, якщо немає фото), tone, description,
 * specifications[], category, sku, stock, preorder.
 */
export default function ProductPage({ products = [], onAddToCart, cartCount = 0,
  onCartOpen,
  favorites = [],
  onToggleFavorite,
  onFavoritesOpen,
  user,
  onAccountOpen,
}) {
  const { slug } = useParams();
  const { loading, error } = useCatalog();

  const product = useMemo(() => {
    return products.find((item) => String(item.slug ?? item.id) === String(slug));
  }, [products, slug]);

  const productName = product?.title ?? product?.name ?? 'Назва товару';
  const images = product
    ? product.images?.length
      ? product.images
      : [product.image].filter(Boolean)
    : [];

  const [activeImage, setActiveImage] = useState(0);

  // При переході на інший товар: нагору, і скидаємо локальний стан
  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImage(0);
  }, [slug]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];

    const sameCategory = products.filter(
      (item) => item.id !== product.id && item.category === product.category,
    );
    const otherProducts = products.filter((item) => item.id !== product.id);
    return (sameCategory.length ? sameCategory : otherProducts).slice(0, 4);
  }, [product, products]);

  // Шапка однакова для обох станів (товар знайдено / не знайдено)
  const header = (
    <Header
      cartCount={cartCount}
      search=""
      onSearchChange={() => {}}
      onCartOpen={onCartOpen}
      favoritesCount={favorites.length}
      onFavoritesOpen={onFavoritesOpen}
      user={user}
      onAccountOpen={onAccountOpen}
    />
  );

  if (!product && (loading || error)) {
    return (
      <>
        {header}
        <main className="product-page">
          <div className="product-page__not-found">
            <h1>{loading ? 'Завантаження…' : 'Не вдалося завантажити товар'}</h1>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        {header}
        <main className="product-page">
          <div className="product-page__not-found">
            <h1>Товар не знайдено</h1>
            <p>Можливо, товар був видалений або посилання неправильне.</p>
            <Link className="product-button" to="/">
              Повернутися до каталогу
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const isFavorite = favorites.includes(product.id);
  const price = Number(product.price ?? 0);
  const sku = product.sku ?? `DP-${String(product.id).padStart(4, '0')}`;

  const stockLabel =
    product.stockLabel ??
    (product.stock === 0
      ? 'Немає в наявності'
      : `${product.preorder ? 'Закінчується' : 'В наявності'}${
          product.stock != null ? ` · ${product.stock} шт` : ''
        }`);

  const handleAddToCart = () => {
    onAddToCart?.(product, 1);
  };

  return (
    <>
      {header}

      <main className="product-page">
        <div className="product-page__container">
          {/* Хлібні крихти */}
          <nav className="product-breadcrumbs" aria-label="Навігація">
            <Link to="/">Головна</Link>
            <span>/</span>
            <Link to="/">Каталог</Link>
            <span>/</span>
            <span>{productName}</span>
          </nav>

          {/* Галерея зліва, інформація та замовлення справа */}
          <section className="product-main">
            <div className="product-gallery">
              <div className="product-gallery__main">
                {images[activeImage] ? (
                  <img src={images[activeImage]} alt={productName} />
                ) : (
                  <div
                    className={`product-gallery__placeholder ${
                      product.tone ? `visual--${product.tone}` : ''
                    }`}
                  >
                    {product.icon ? (
                      <span style={{ fontSize: 120 }}>{product.icon}</span>
                    ) : (
                      'Фото товару'
                    )}
                  </div>
                )}
                {images.length > 1 && (
                  <span className="product-gallery__counter">
                    {activeImage + 1}/{images.length}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="product-gallery__thumbs">
                  {images.map((image, index) => (
                    <button
                      className={`product-gallery__thumb ${activeImage === index ? 'is-active' : ''}`}
                      key={`${image}-${index}`}
                      onClick={() => setActiveImage(index)}
                      type="button"
                      aria-label={`Показати фото ${index + 1}`}
                    >
                      <img src={image} alt={`${productName} — фото ${index + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <aside className="product-buy-card">
              {/* <div className="product-stock">
                <span className="product-stock__dot" />
                {stockLabel}
              </div> */}

              <div className="product-sku">Артикул: {sku}</div>

              <h1>{productName}</h1>

              <div className="product-price-panel">
                <div>
                  <span>Ціна для дропу</span>
                  <strong>{price.toLocaleString('uk-UA')} грн</strong>
                </div>
              </div>

              <div className="product-buy-actions">
                <button className="product-button" type="button" onClick={handleAddToCart}>
                  Додати до замовлення
                </button>
                <button
                  className={`product-favorite ${isFavorite ? 'is-active' : ''}`}
                  type="button"
                  onClick={() => onToggleFavorite?.(product.id)}
                  aria-label="Додати в обране"
                >
                  {isFavorite ? '♥' : '♡'}
                </button>
              </div>

              <ul className="product-delivery">
                <li>Відправлення зі складу постачальника</li>
                <li>Відстеження статусу замовлення</li>
                <li>Можливість відправлення післяплатою</li>
              </ul>

              {product.category && (
                <div className="product-tags">
                  <span>Категорія:</span>
                  <Link to="/">{product.category}</Link>
                </div>
              )}
            </aside>
          </section>

          {/* Опис */}
          <section className="product-information">
            <div className="product-information__content">
              <h2>Опис товару</h2>
              {product.description ? (
                <p>{product.description}</p>
              ) : (
                <p>Опис цього товару буде додано найближчим часом.</p>
              )}
            </div>

            <aside className="product-mini-card">
              {images[0] ? (
                <img src={images[0]} alt="" />
              ) : (
                product.icon && <span style={{ fontSize: 48 }}>{product.icon}</span>
              )}
              <div>
                <strong>{productName}</strong>
                <span>{price.toLocaleString('uk-UA')} грн</span>
                <button type="button" className="product-button" onClick={handleAddToCart}>
                  Додати до замовлення
                </button>
              </div>
            </aside>
          </section>

          {/* Схожі товари */}
          {relatedProducts.length > 0 && (
            <section className="product-related">
              <h2>Вам також може сподобатися</h2>
              <div className="product-related__grid">
                {relatedProducts.map((item) => {
                  const itemName = item.title ?? item.name;
                  const itemImage = item.images?.[0] ?? item.image;
                  const itemSlug = item.slug ?? item.id;

                  return (
                    <Link
                      className="product-related-card"
                      to={`/product/${itemSlug}`}
                      key={item.id}
                    >
                      <div className="product-related-card__image">
                        {itemImage ? (
                          <img src={itemImage} alt={itemName} />
                        ) : (
                          <span style={{ fontSize: 56 }}>{item.icon ?? 'Фото'}</span>
                        )}
                      </div>
                      <strong>{itemName}</strong>
                      <span>{Number(item.price ?? 0).toLocaleString('uk-UA')} грн</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}
