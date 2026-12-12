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
import { products, categories } from './data/products.js';

export default function App() {
  // Локальний стан демоверсії. Пізніше його можна замінити даними з backend API.
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Усі');
  const [cartCount, setCartCount] = useState(0);
  const [favorites, setFavorites] = useState([]);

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
  }, [search, activeCategory]);

  const toggleFavorite = (id) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  return (
    <>
      <Header cartCount={cartCount} search={search} onSearchChange={setSearch} />
      <main className="page-shell">
        <Hero />
        <Benefits />
        <Categories
          categories={categories}
          activeCategory={activeCategory}
          onSelect={(category) => setActiveCategory(category)}
        />
        <ProductSection
          title="Нові надходження"
          subtitle="Поповнюємо склад — нові можливості для продажів"
          products={filteredProducts.slice(0, 12)}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onAddToCart={() => setCartCount((count) => count + 1)}
          activeCategory={activeCategory}
          search={search}
          onResetFilters={() => {
            setActiveCategory('Усі');
            setSearch('');
          }}
        />
        <GettingStarted />
        <ProductSection
          title="Хіти продажів"
          subtitle="Товари, які найкраще продають наші партнери цього тижня"
          products={products.filter((product) => product.hit).slice(0, 6)}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onAddToCart={() => setCartCount((count) => count + 1)}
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
