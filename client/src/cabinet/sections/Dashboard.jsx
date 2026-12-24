import { Link } from 'react-router-dom';
import { Banknote, Box, FolderTree, Image, PackagePlus, Truck, Wallet } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { can } from '../access';
import { useCabinet } from '../CabinetContext';
import { OWN } from '../demoData';
import { financeSummary, money, orderStats, visibleTo } from '../helpers';
import { EmptyState, Panel, StatCard } from '../ui';
import CategoryIcon from '../../components/CategoryIcon';

export default function Dashboard({ viewer, favorites, onToggleFavorite }) {
  const { products, categories, banners, ...all } = useCabinet();
  const orders = visibleTo(viewer, all.orders, OWN);
  const transactions = visibleTo(viewer, all.transactions, OWN);
  const stats = orderStats(orders);
  const finance = financeSummary(transactions, orders);
  const newOrders = orders.filter((order) => order.status === 'new').length;
  const latest = [...products].sort((a, b) => b.id - a.id).slice(0, 6);
  const popular = products.filter((product) => product.hit).slice(0, 6);
  const actions = [
    { key: 'products', label: 'Додати товар', icon: PackagePlus },
    { key: 'banners', label: 'Змінити банери', icon: Image },
    { key: 'categories', label: 'Керувати категоріями', icon: FolderTree },
    { key: 'orders', label: 'Обробити замовлення', icon: Box },
  ];

  const allowed = actions.filter((action) => can(viewer, action.key));

  return (
    <>
      <p className="cab-lead">Вітаємо, {viewer.name}!</p>
      <div className="cab-stats">
        {can(viewer, 'finance') && (
          <StatCard icon={Wallet} label={viewer.role === 'dropshipper' ? 'Баланс' : 'Баланс дропшиперів'} value={money(finance.balance)} />
        )}
        {can(viewer, 'orders') && (
          <>
            <StatCard icon={Box} label="Нові замовлення" value={newOrders} tone="cyan" />
            <StatCard icon={Truck} label="У роботі" value={stats.inWork} tone="warning" />
          </>
        )}
        {can(viewer, 'statistics') && (
          <StatCard icon={Banknote} label="Заробіток" value={money(stats.profit)} />
        )}
        {can(viewer, 'products') && (
          <StatCard icon={PackagePlus} label="Товарів" value={products.length} />
        )}
        {can(viewer, 'categories') && (
          <StatCard icon={FolderTree} label="Категорій" value={categories.length} tone="cyan" />
        )}
        {can(viewer, 'banners') && (
          <StatCard icon={Image} label="Банерів" value={banners.length} tone="warning" />
        )}
      </div>

      {can(viewer, 'catalog') && (
        <Link className="cab-promo" to="/cabinet/catalog">
          <b>Перейти в каталог</b>
          <span>{products.length} товарів для вашого бізнесу</span>
        </Link>
      )}

      {allowed.length > 0 && (
        <Panel title="Швидкі дії">
          <div className="cab-actions">
            {allowed
              .map(({ key, label, icon: Icon }) => (
                <Link key={key} className="cab-actions__item" to={`/cabinet/${key}`}>
                  <Icon size={20} aria-hidden="true" />
                  {label}
                </Link>
              ))}
          </div>
        </Panel>
      )}

      {can(viewer, 'catalog') && (
        <>
          <Panel title="Популярні товари">
            {popular.length ? (
              <ul className="cab-mini">
                {popular.map((product) => (
                  <li key={product.id}>
                    <Link
                      className="cab-mini__item"
                      to={product.demo ? '/cabinet/catalog' : `/product/${product.slug}`}
                    >
                      {product.image ? (
                        <img src={product.image} alt={product.name} loading="lazy" />
                      ) : (
                        <span className="cab-mini__icon">
                          <CategoryIcon category={product.category} />
                        </span>
                      )}
                      <span className="cab-mini__name">{product.name}</span>
                      <b>{money(product.price)}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState />
            )}
          </Panel>
          <Panel title="Новинки" action={<Link to="/cabinet/catalog">Дивитись усі</Link>}>
            <div className="cab-grid">
              {latest.map((product) => (
                <div key={product.id} className={product.demo ? 'cab-grid__item--demo' : undefined}>
                  <ProductCard
                    product={product}
                    favorite={favorites.includes(product.id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}

      <Panel title="Новини проєкту">
        <EmptyState text="Новин поки немає" />
      </Panel>
    </>
  );
}
