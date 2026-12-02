import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from './auth';
import { supabase } from './supabase';

const STORAGE_KEY = 'storynest_wishlist';

interface WishlistContextValue {
  bookIds: string[];
  has: (bookId: string) => boolean;
  toggle: (bookId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue>({
  bookIds: [],
  has: () => false,
  toggle: async () => {},
});

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [bookIds, setBookIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!user || !supabase) return;
    supabase
      .from('wishlists')
      .select('book_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) {
          const ids = data.map((r: { book_id: string }) => r.book_id);
          setBookIds(ids);
        }
      });
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookIds));
    } catch {
      // ignore storage errors
    }
  }, [bookIds]);

  const has = useCallback((bookId: string) => bookIds.includes(bookId), [bookIds]);

  const toggle = useCallback(
    async (bookId: string) => {
      const exists = bookIds.includes(bookId);
      setBookIds((prev) => (exists ? prev.filter((id) => id !== bookId) : [...prev, bookId]));

      if (user && supabase) {
        if (exists) {
          await supabase.from('wishlists').delete().eq('user_id', user.id).eq('book_id', bookId);
        } else {
          await supabase.from('wishlists').insert({ user_id: user.id, book_id: bookId });
        }
      }
    },
    [bookIds, user],
  );

  return (
    <WishlistContext.Provider value={{ bookIds, has, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
