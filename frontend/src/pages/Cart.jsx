import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import Loader from "../components/Loader";
import OrderSummary from "../components/OrderSummary";
import QuantitySelector from "../components/QuantitySelector";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/formatPrice";

export default function Cart() {
  const { cart, cartLoaded, fetchCart, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const [busyItemId, setBusyItemId] = useState(null);
  const [error, setError] = useState("");

  // Always show fresh prices and stock when the page opens
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  async function handleQuantityChange(itemId, newQuantity) {
    setError("");
    setBusyItemId(itemId);
    try {
      await updateQuantity(itemId, newQuantity);
    } catch (err) {
      const data = err.response?.data;
      setError(data?.detail || data?.quantity?.[0] || "Could not update the quantity.");
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleRemove(itemId) {
    setError("");
    setBusyItemId(itemId);
    try {
      await removeItem(itemId);
    } catch {
      setError("Could not remove the item. Please try again.");
    } finally {
      setBusyItemId(null);
    }
  }

  if (!cartLoaded) return <Loader text="Loading your cart..." />;

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <ShoppingBag size={56} className="mx-auto text-gray-300" />
        <h1 className="mt-4 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-gray-500">Looks like you have not added anything yet.</p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const hasStockProblem = cart.items.some((item) => item.quantity > item.product.stock);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold md:text-3xl">
        My Cart <span className="text-base font-normal text-gray-500">({cart.total_items} items)</span>
      </h1>

      {error && (
        <p role="alert" className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Items */}
        <ul className="divide-y border-y">
          {cart.items.map((item) => {
            const busy = busyItemId === item.id;
            const { product } = item;

            return (
              <li key={item.id} className={`flex gap-4 py-5 ${busy ? "opacity-60" : ""}`}>
                <Link
                  to={`/product/${product.slug}`}
                  className="h-28 w-20 shrink-0 overflow-hidden rounded bg-gray-100 sm:h-32 sm:w-24"
                >
                  {product.main_image && (
                    <img src={product.main_image} alt={product.name} className="h-full w-full object-cover" />
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <Link to={`/product/${product.slug}`} className="font-medium hover:text-brand">
                      {product.name}
                    </Link>
                    {item.size && <p className="mt-1 text-sm text-gray-500">Size: {item.size}</p>}
                    <p className="text-sm text-gray-500">{formatPrice(product.price)} each</p>
                    {item.quantity > product.stock && (
                      <p className="mt-1 text-xs font-semibold text-red-600">
                        {product.stock === 0
                          ? "Out of stock – please remove this item."
                          : `Only ${product.stock} left – please reduce the quantity.`}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <QuantitySelector
                      value={item.quantity}
                      max={Math.min(product.stock, 10)}
                      onChange={(newQuantity) => handleQuantityChange(item.id, newQuantity)}
                      disabled={busy}
                    />
                    <p className="font-semibold">{formatPrice(item.subtotal)}</p>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      disabled={busy}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={16} /> Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Summary */}
        <div className="lg:sticky lg:top-40 lg:self-start">
          <OrderSummary itemCount={cart.total_items} total={cart.total_price}>
            {hasStockProblem && (
              <p className="mb-3 text-xs font-semibold text-red-600">
                Please fix the stock problems in your cart before checking out.
              </p>
            )}
            <button
              type="button"
              onClick={() => navigate("/checkout")}
              disabled={hasStockProblem}
              className="w-full rounded-full bg-brand py-3 text-sm font-semibold uppercase tracking-wide text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Proceed to Checkout
            </button>
            <Link
              to="/products"
              className="mt-3 block text-center text-sm text-gray-600 hover:underline"
            >
              Continue shopping
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}