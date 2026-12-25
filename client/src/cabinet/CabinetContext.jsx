import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../data/CatalogContext';
import { banners as initialBanners } from '../data/banners';
import { getOrders, getTransactions } from '../data/ordersApi';
import * as demo from './demoData';

const CabinetContext = createContext(null);
const noRecords = { userId: null, orders: [], transactions: [], error: '' };

// Orders and transactions come from the server. The rest is demo state until it has a backend.
export function CabinetProvider({ children }) {
  const catalog = useCatalog();
  const [editedProducts, setProducts] = useState(null);
  const [editedCategories, setCategories] = useState(null);
  const [banners, setBanners] = useState(initialBanners);
  const [users, setUsers] = useState(demo.users);
  const [records, setRecords] = useState(noRecords);
  const latestLoad = useRef(0);

  const loadRecords = useCallback(async (user) => {
    const load = ++latestLoad.current;
    try {
      const [orders, transactions] = await Promise.all([
        getOrders(),
        // Managers have no access to money
        user.role === 'manager' ? [] : getTransactions(),
      ]);
      if (load === latestLoad.current) setRecords({ userId: user.id, orders, transactions, error: '' });
    } catch (err) {
      if (load !== latestLoad.current) return;
      // Another user's records are never kept on the screen
      setRecords((current) => ({ ...(current.userId === user.id ? current : noRecords), error: err.message }));
    }
  }, []);

  const products = editedProducts ?? catalog.products;
  const categories = editedCategories ?? catalog.categories;

  // The catalog holds the saved value; demo edits keep their own copy of the list
  const { updateProduct } = catalog;
  const saveAvailability = useCallback((id, changes) => {
    updateProduct(id, changes);
    setProducts((list) => list?.map((p) => (p.id === id ? { ...p, ...changes } : p)) ?? list);
  }, [updateProduct]);

  const value = useMemo(
    () => ({
      products, setProducts, categories, setCategories, banners, setBanners,
      users, setUsers, records, loadRecords, saveAvailability,
      loading: catalog.loading,
    }),
    [products, categories, banners, users, records, loadRecords, saveAvailability, catalog.loading],
  );

  return <CabinetContext.Provider value={value}>{children}</CabinetContext.Provider>;
}

export const useCabinet = () => useContext(CabinetContext);
