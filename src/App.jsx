import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProductPage from './pages/ProductPage';
import HomePage from './HomePage';
import { products } from './data/products';

export default function App() {
  const [cartCount, setCartCount] = useState(0);

  const handleAddToCart = (product, quantity = 1) => {
    setCartCount((count) => count + quantity);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage cartCount={cartCount} onAddToCart={handleAddToCart} />}
        />
        <Route
          path="/product/:slug"
          element={<ProductPage products={products} onAddToCart={handleAddToCart} />}
        />
      </Routes>
    </BrowserRouter>
  );
}
