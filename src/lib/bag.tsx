import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'storynest_bag';

interface BagContextValue {
  bookIds: string[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (bookId: string) => void;
  remove: (bookId: string) => void;
  clear: () => void;
  has: (bookId: string) => boolean;
}

const BagContext = createContext<BagContextValue>({
  bookIds: [],
  isOpen: false,
  open: () => {},
  close: () => {},
  add: () => {},
  remove: () => {},
  clear: () => {},
  has: () => false,
});

export function BagProvider({ children }: { children: ReactNode }) {
  const [bookIds, setBookIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookIds));
    } catch {
      // ignore
    }
  }, [bookIds]);

  const add = useCallback((bookId: string) => {
    setBookIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
    setIsOpen(true);
  }, []);

  const remove = useCallback((bookId: string) => {
    setBookIds((prev) => prev.filter((id) => id !== bookId));
  }, []);

  const clear = useCallback(() => setBookIds([]), []);
  const has = useCallback((bookId: string) => bookIds.includes(bookId), [bookIds]);

  return (
    <BagContext.Provider
      value={{
        bookIds,
        isOpen,
        open: () => setIsOpen(true),
        close: () => setIsOpen(false),
        add,
        remove,
        clear,
        has,
      }}
    >
      {children}
    </BagContext.Provider>
  );
}

export function useBag() {
  return useContext(BagContext);
}
