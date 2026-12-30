import { useState } from "react";
import { Tag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CouponBox() {
  const { cart, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action) {
    setError("");
    setBusy(true);
    try {
      await action();
      setCode("");
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    run(() => applyCoupon(code));
  }

  const message = error || cart.coupon_problem;

  return (
    <div className="mb-4">
      {cart.coupon_code ? (
        <div className="flex items-center justify-between rounded border border-dashed border-gray-400 bg-white px-3 py-2 text-sm">
          <span className="flex items-center gap-2 font-semibold">
            <Tag size={16} /> {cart.coupon_code}
          </span>
          <button
            type="button"
            onClick={() => run(removeCoupon)}
            disabled={busy}
            className="font-medium text-brand hover:underline disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <label htmlFor="coupon" className="sr-only">Coupon code</label>
          <input
            id="coupon"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Coupon code"
            maxLength={20}
            autoComplete="off"
            className="w-full min-w-0 rounded border bg-white px-3 py-2 text-sm uppercase placeholder:normal-case"
          />
          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="rounded bg-black px-4 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
          >
            Apply
          </button>
        </form>
      )}

      {message && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}