import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEMO_CATALOG, fetchCatalog, type CatalogData } from './catalog';

interface CatalogContextValue {
  catalog: CatalogData;
  loading: boolean;
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue>({
  catalog: DEMO_CATALOG,
  loading: false,
  refresh: async () => {},
});

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<CatalogData>(DEMO_CATALOG);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await fetchCatalog();
    setCatalog(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <CatalogContext.Provider value={{ catalog, loading, refresh }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  return useContext(CatalogContext);
}
