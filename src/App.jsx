import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProductPage from './pages/ProductPage';
import CatalogPage from './pages/CatalogPage';
import HomePage from './HomePage';
import CartModal from './components/CartModal';
import { products } from './data/products';

export default function App() {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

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

  const handleRemove = (id) => setCartItems((items) => items.filter((item) => item.product.id !== id));
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  return (
    <>
    <Routes>
      <Route path="/" element={<HomePage cartCount={cartCount} onCartOpen={openCart} onAddToCart={handleAddToCart} />} />
      <Route path="/catalog" element={<CatalogPage cartCount={cartCount} onCartOpen={openCart} />} />
      <Route
        path="/product/:slug"
        element={<ProductPage products={products} onAddToCart={handleAddToCart} cartCount={cartCount} onCartOpen={openCart} />}
      />
    </Routes>
    <CartModal
      isOpen={isCartOpen}
      items={cartItems}
      onClose={closeCart}
      onChangeQuantity={handleChangeQuantity}
      onRemove={handleRemove}
    />
    </>
  );
}
