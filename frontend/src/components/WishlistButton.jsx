import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";

export default function WishlistButton({ productId, variant = "icon", className = "" }) {
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);

  const saved = isInWishlist(productId);
  const label = saved ? "Remove from wishlist" : "Add to wishlist";

  async function handleClick() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setBusy(true);
    try {
      await toggleWishlist(productId);
    } catch (error) {
      console.error("Could not update wishlist", error);
    } finally {
      setBusy(false);
    }
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={saved}
        className={`flex items-center justify-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold uppercase tracking-wide transition disabled:opacity-50 ${
          saved ? "border-brand text-brand" : "border-gray-300 hover:border-black"
        } ${className}`}
      >
        <Heart size={18} className={saved ? "fill-brand text-brand" : ""} />
        {saved ? "Wishlisted" : "Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-label={label}
      aria-pressed={saved}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-110 disabled:opacity-50 ${className}`}
    >
      <Heart size={18} className={saved ? "fill-brand text-brand" : "text-gray-700"} />
    </button>
  );
}