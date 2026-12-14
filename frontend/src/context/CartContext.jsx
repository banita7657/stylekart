import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const EMPTY_CART = { id: null, items: [], total_items: 0, total_price: "0.00" };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // We remember WHOSE cart we loaded, so a new user never sees the old user's cart
  const [cartData, setCartData] = useState({ ownerId: null, cart: EMPTY_CART });

  const cartLoaded = userId !== null && cartData.ownerId === userId;
  const cart = cartLoaded ? cartData.cart : EMPTY_CART;

  const saveCart = useCallback(
    (newCart) => setCartData({ ownerId: userId, cart: newCart }),
    [userId]
  );

  const fetchCart = useCallback(async () => {
    try {
      const response = await api.get("/cart/");
      saveCart(response.data);
    } catch (error) {
      console.error("Could not load cart", error);
    }
  }, [saveCart]);

  useEffect(() => {
    if (userId) {
      fetchCart();
    }
  }, [userId, fetchCart]);

  async function addToCart(productId, size = "", quantity = 1) {
    const response = await api.post("/cart/items/", {
      product_id: productId,
      size,
      quantity,
    });
    saveCart(response.data);
  }

  async function updateQuantity(itemId, quantity) {
    const response = await api.patch(`/cart/items/${itemId}/`, { quantity });
    saveCart(response.data);
  }

  async function removeItem(itemId) {
    const response = await api.delete(`/cart/items/${itemId}/`);
    saveCart(response.data);
  }

  const value = {
    cart,
    cartLoaded,
    cartCount: cart.total_items,
    fetchCart,
    addToCart,
    updateQuantity,
    removeItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}