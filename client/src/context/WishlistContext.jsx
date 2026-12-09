import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { wishlistApi } from '../api/services';
import { getErrorMessage } from '../api/axios';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [ids, setIds] = useState(() => new Set());
  // Bumped on every toggle so a slow initial fetch can never overwrite a newer click
  const mutations = useRef(0);

  // Load the saved ids when someone logs in; clear them on logout
  useEffect(() => {
    if (!user) {
      setIds(new Set());
      return;
    }
    const startedAt = mutations.current;
    wishlistApi.ids().then((d) => { if (mutations.current === startedAt) setIds(new Set(d.ids)); }).catch(() => {});
  }, [user]);

  const toggle = useCallback(
    async (productId) => {
      if (!user) {
        toast.info('Log in to save items to your wishlist');
        navigate('/login', { state: { from: location.pathname + location.search } });
        return;
      }
      const saved = ids.has(productId);
      mutations.current += 1;
      // Optimistic update: the heart changes instantly, and rolls back if the server rejects it
      setIds((prev) => {
        const next = new Set(prev);
        saved ? next.delete(productId) : next.add(productId);
        return next;
      });
      try {
        await (saved ? wishlistApi.remove(productId) : wishlistApi.add(productId));
        toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist');
      } catch (err) {
        setIds((prev) => {
          const next = new Set(prev);
          saved ? next.add(productId) : next.delete(productId);
          return next;
        });
        toast.error(getErrorMessage(err));
      }
    },
    [user, ids, toast, navigate, location]
  );

  const value = useMemo(() => ({ ids, has: (id) => ids.has(id), toggle, count: ids.size }), [ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
