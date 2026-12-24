import { useMemo, useState } from 'react';
import {
  Search,
  Heart,
  UserRound,
  ShoppingCart,
  ChevronDown,
  ArrowRight,
  Truck,
  Box,
  ShieldCheck,
  Download,
  Headphones,
  House,
  Baby,
  CarFront,
  Tent,
  CookingPot,
  Flashlight,
  Star,
  Send,
  Menu,
  X,
  Clock3,
  PackageCheck,
  Zap,
  CircleHelp,
} from 'lucide-react';

import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Benefits from './components/Benefits.jsx';
import Categories from './components/Categories.jsx';
import ProductSection from './components/ProductSection.jsx';
import GettingStarted from './components/GettingStarted.jsx';
import InfoBlocks from './components/InfoBlocks.jsx';
import Footer from './components/Footer.jsx';
import { useCatalog } from './data/CatalogContext.jsx';

export default function HomePage({
  cartCount,
  onAddToCart,
  onCartOpen,
  favorites,
  onToggleFavorite: toggleFavorite,
  onFavoritesOpen,
  user,
  onAccountOpen,
  onRegister,
}) {
  const { products, categories } = useCatalog();
  // Локальний стан демоверсії. Пізніше його можна замінити даними з backend API.
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Усі');

  // Пошук і фільтрація поки працюють у браузері на тестовому масиві товарів.
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        `${product.name} ${product.category}`.toLowerCase().includes(normalizedSearch);
      const matchesCategory = activeCategory === 'Усі' || product.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, activeCategory]);

  return (
    <>
      <Header
        cartCount={cartCount}
        search={search}
        onSearchChange={setSearch}
        onCartOpen={onCartOpen}
        favoritesCount={favorites.length}
        onFavoritesOpen={onFavoritesOpen}
        user={user}
        onAccountOpen={onAccountOpen}
      />
      <main className="page-shell">
        <Hero onRegister={onRegister} />
        <Benefits />
        <Categories
          categories={categories}
          activeCategory={activeCategory}
          onSelect={(category) => setActiveCategory(category)}
        />
        <ProductSection
          title="Нові надходження"
          subtitle="Поповнюємо склад — нові можливості для продажів"
          products={filteredProducts}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onAddToCart={onAddToCart}
          activeCategory={activeCategory}
          search={search}
          onResetFilters={() => {
            setActiveCategory('Усі');
            setSearch('');
          }}
        />
        <GettingStarted onRegister={onRegister} />
        <ProductSection
          title="Хіти продажів"
          subtitle="Товари, які найкраще продають наші партнери цього тижня"
          products={products.filter((product) => product.hit).slice(0, 6)}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onAddToCart={onAddToCart}
          compact
        />
        <InfoBlocks />
      </main>
      <Footer />
      {/* <div className="toast-hint" aria-live="polite">
        <span className="toast-hint__dot" /> Демоверсія каталогу · дані тестові
      </div> */}
    </>
  );
}
