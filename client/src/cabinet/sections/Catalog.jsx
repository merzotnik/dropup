import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { isInStock } from '../../data/availability';
import { useCabinet } from '../CabinetContext';
import { Chips, EmptyState, Pager, Panel, usePagination } from '../ui';

const TABS = [
  { key: 'all', label: 'Всі товари' },
  { key: 'hit', label: 'Хіт' },
  { key: 'new', label: 'Новинки' },
  { key: 'favorite', label: 'Обране' },
];
const NEW_COUNT = 12;

function Buy({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="cab-buy">
      <div className="cab-buy__quantity">
        <button type="button" aria-label="Менше" disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)}>
          <Minus size={14} />
        </button>
        <span>{quantity}</span>
        <button type="button" aria-label="Більше" onClick={() => setQuantity(quantity + 1)}>
          <Plus size={14} />
        </button>
      </div>
      <button type="button" className="cab-buy__add" aria-label="Додати до кошика" disabled={!isInStock(product)} onClick={() => onAddToCart(product, quantity)}>
        <ShoppingCart size={16} />
      </button>
    </div>
  );
}

export default function Catalog({ favorites, onToggleFavorite, onAddToCart }) {
  const { products, categories, loading } = useCabinet();
  const [params] = useSearchParams();
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [tab, setTab] = useState('all');
  const query = (params.get('q') ?? '').toLowerCase();

  const newIds = new Set([...products].sort((a, b) => b.id - a.id).slice(0, NEW_COUNT).map((p) => p.id));
  const matches = {
    all: () => true,
    hit: (product) => product.hit,
    new: (product) => newIds.has(product.id),
    favorite: (product) => favorites.includes(product.id),
  };
  const rows = products.filter(
    (product) =>
      matches[tab](product) &&
      (!category || product.category === category) &&
      (!query || `${product.name} ${product.sku}`.toLowerCase().includes(query)),
  );
  if (sort) rows.sort((a, b) => (sort === 'asc' ? a.price - b.price : b.price - a.price));
  const pager = usePagination(rows, 16);

  return (
    <>
      <Panel title="Фільтри">
        <div className="cab-filters">
          <select className="cab-input" aria-label="Категорія" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Всі категорії</option>
            {categories.map((item) => (
              <option key={item.name}>{item.name}</option>
            ))}
          </select>
          <select className="cab-input" aria-label="Сортування за ціною" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Ціна</option>
            <option value="asc">Спочатку дешевші</option>
            <option value="desc">Спочатку дорожчі</option>
          </select>
        </div>
        <Chips label="Добірки" options={TABS} value={tab} onChange={setTab} />
      </Panel>
      <Panel>
        {pager.items.length ? (
          <div className="cab-grid">
            {pager.items.map((product) => (
              <div className={`cab-grid__item ${product.demo ? 'cab-grid__item--demo' : ''}`} key={product.id}>
                <ProductCard
                  product={product}
                  favorite={favorites.includes(product.id)}
                  onToggleFavorite={onToggleFavorite}
                />
                <Buy product={product} onAddToCart={onAddToCart} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text={loading ? 'Завантаження…' : 'Товарів не знайдено'} />
        )}
        <Pager pager={pager} sizes={[16, 32, 64]} />
      </Panel>
    </>
  );
}
