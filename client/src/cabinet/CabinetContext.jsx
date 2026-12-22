import { createContext, useContext, useMemo, useState } from 'react';
import { useCatalog } from '../data/CatalogContext';
import { banners as initialBanners } from '../data/banners';
import * as demo from './demoData';

const CabinetContext = createContext(null);

// Demo state: edits live until the page is reloaded and never reach the public site
export function CabinetProvider({ children }) {
  const catalog = useCatalog();
  const [editedProducts, setProducts] = useState(null);
  const [editedCategories, setCategories] = useState(null);
  const [banners, setBanners] = useState(initialBanners);
  const [orders, setOrders] = useState(demo.orders);
  const [users, setUsers] = useState(demo.users);

  const products = editedProducts ?? catalog.products;
  const categories = editedCategories ?? catalog.categories;

  const value = useMemo(
    () => ({
      products, setProducts, categories, setCategories, banners, setBanners,
      orders, setOrders, users, setUsers, transactions: demo.transactions,
      loading: catalog.loading,
    }),
    [products, categories, banners, orders, users, catalog.loading],
  );

  return <CabinetContext.Provider value={value}>{children}</CabinetContext.Provider>;
}

export const useCabinet = () => useContext(CabinetContext);
