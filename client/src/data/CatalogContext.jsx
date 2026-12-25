import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CatalogContext = createContext({
  products: [],
  categories: [],
  loading: true,
  error: false,
});

async function getJson(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${url}`);
  return res.json();
}

// Loads the catalog from the backend once and shares it with all components
export function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState({
    products: [],
    categories: [],
    loading: true,
    error: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([getJson('/api/products', signal), getJson('/api/categories', signal)])
      .then(([products, categories]) =>
        setCatalog({ products, categories, loading: false, error: false }),
      )
      .catch((err) => {
        if (signal.aborted) return;
        console.error(err);
        setCatalog({ products: [], categories: [], loading: false, error: true });
      });

    return () => controller.abort();
  }, []);

  // Keeps the shop in step after a change saved in the cabinet
  const updateProduct = useCallback((id, changes) => {
    setCatalog((current) => ({
      ...current,
      products: current.products.map((p) => (p.id === id ? { ...p, ...changes } : p)),
    }));
  }, []);
  const value = useMemo(() => ({ ...catalog, updateProduct }), [catalog, updateProduct]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
