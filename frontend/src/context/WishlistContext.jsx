import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);
const EMPTY_LIST = [];

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // Remember WHOSE wishlist we loaded (same idea as CartContext)
  const [wishlistData, setWishlistData] = useState({ ownerId: null, items: EMPTY_LIST });

  const wishlistLoaded = userId !== null && wishlistData.ownerId === userId;
  const wishlistItems = wishlistLoaded ? wishlistData.items : EMPTY_LIST;

  const saveItems = useCallback(
    (items) => setWishlistData({ ownerId: userId, items }),
    [userId]
  );

  const fetchWishlist = useCallback(async () => {
    try {
      const response = await api.get("/wishlist/");
      saveItems(response.data);
    } catch (error) {
      console.error("Could not load wishlist", error);
    }
  }, [saveItems]);

  useEffect(() => {
    if (userId) {
      fetchWishlist();
    }
  }, [userId, fetchWishlist]);

  function isInWishlist(productId) {
    return wishlistItems.some((item) => item.product.id === productId);
  }

  async function toggleWishlist(productId) {
    const response = isInWishlist(productId)
      ? await api.delete(`/wishlist/${productId}/`)
      : await api.post("/wishlist/", { product_id: productId });
    saveItems(response.data);
  }

  const value = {
    wishlistItems,
    wishlistLoaded,
    wishlistCount: wishlistItems.length,
    fetchWishlist,
    isInWishlist,
    toggleWishlist,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  return useContext(WishlistContext);
}