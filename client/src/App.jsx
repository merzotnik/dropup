import { useEffect, useRef, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import ProductPage from './pages/ProductPage';
import CatalogPage from './pages/CatalogPage';
import HomePage from './HomePage';
import CabinetPage from './cabinet/CabinetPage';
import CartModal from './components/CartModal';
import PageTransition from './components/PageTransition';
import './styles/animations.scss';
import ThemeToggle from './components/ThemeToggle';
import Snowfall from './components/snow/Snowfall';
import AuthModal from './components/AuthModal';
import FavoritesModal from './components/FavoritesModal';
import { useCatalog } from './data/CatalogContext';
import { getCurrentUser } from './data/authApi';

export default function App() {
  const { products } = useCatalog();
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  // Set when a guest pressed "checkout": continue there after signing in
  const wantsCheckout = useRef(false);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const navigate = useNavigate();

  // The session cookie is httpOnly, so only the server knows who is signed in
  useEffect(() => {
    // Left over from the demo version
    localStorage.removeItem('dropup-user');
    getCurrentUser()
      .then((current) => setUser((existing) => existing ?? current))
      .catch((err) => console.error(err))
      .finally(() => setAuthChecked(true));
  }, []);

  const handleAuthorize = (nextUser) => {
    setUser(nextUser);
    setIsAuthOpen(false);
    if (wantsCheckout.current) navigate('/cabinet/checkout');
    wantsCheckout.current = false;
  };
  const handleLogout = () => {
    setUser(null);
    setIsAuthOpen(false);
  };

  const toggleFavorite = (id) =>
    setFavoriteIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  const favoriteProducts = products.filter((product) => favoriteIds.includes(product.id));
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Add a product (or increase its quantity) and open the cart window
  const handleAddToCart = (product, quantity = 1) => {
    setCartItems((items) => {
      const existing = items.find((item) => item.product.id === product.id);
      if (existing) {
        return items.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [...items, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const handleChangeQuantity = (id, quantity) => {
    setCartItems((items) =>
      quantity < 1
        ? items.filter((item) => item.product.id !== id)
        : items.map((item) => (item.product.id === id ? { ...item, quantity } : item)),
    );
  };

  const handleRemove = (id) =>
    setCartItems((items) => items.filter((item) => item.product.id !== id));
  const closeCart = () => setIsCartOpen(false);
  const handleCheckout = () => {
    closeCart();
    if (user) return navigate('/cabinet/checkout');
    wantsCheckout.current = true;
    setAuthMode('login');
    return setIsAuthOpen(true);
  };

  const openAuth = (mode) => {
    if (user) return navigate('/cabinet');
    setAuthMode(mode);
    return setIsAuthOpen(true);
  };

  // Props shared by every page that renders the header or favorite buttons
  const shared = {
    cartCount,
    onCartOpen: () => setIsCartOpen(true),
    favorites: favoriteIds,
    onToggleFavorite: toggleFavorite,
    onFavoritesOpen: () => setIsFavoritesOpen(true),
    onAddToCart: handleAddToCart,
    user,
    // A signed-in user goes straight to the cabinet
    onAccountOpen: () => openAuth('login'),
    onRegister: () => openAuth('register'),
  };

  return (
    <>
      <ThemeToggle />
      <Snowfall />
      <PageTransition>
        <Routes>
          <Route path="/" element={<HomePage {...shared} />} />
          <Route path="/catalog" element={<CatalogPage {...shared} />} />
          <Route path="/product/:slug" element={<ProductPage products={products} {...shared} />} />
          <Route
            path="/cabinet/*"
            element={
              <CabinetPage
                {...shared}
                authChecked={authChecked}
                cartTotal={cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)}
                onAccountOpen={() => setIsAuthOpen(true)}
                cartItems={cartItems}
                onClearCart={() => setCartItems([])}
              />
            }
          />
        </Routes>
      </PageTransition>
      <CartModal
        isOpen={isCartOpen}
        items={cartItems}
        onClose={closeCart}
        onChangeQuantity={handleChangeQuantity}
        onRemove={handleRemove}
        onCheckout={handleCheckout}
      />
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        user={user}
        onClose={() => {
          wantsCheckout.current = false;
          setIsAuthOpen(false);
        }}
        onAuthorize={handleAuthorize}
        onLogout={handleLogout}
      />
      <FavoritesModal
        isOpen={isFavoritesOpen}
        items={favoriteProducts}
        onClose={() => setIsFavoritesOpen(false)}
        onRemove={toggleFavorite}
        onAddToCart={handleAddToCart}
      />
    </>
  );
}
