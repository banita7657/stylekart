import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import { useWishlist } from "../context/WishlistContext";
import usePageTitle from "../hooks/usePageTitle";

export default function Wishlist() {
  usePageTitle("My Wishlist");
  const { wishlistItems, wishlistLoaded, wishlistCount, fetchWishlist } = useWishlist();

  // Fresh prices and stock every time the page opens
  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  if (!wishlistLoaded) return <Loader text="Loading your wishlist..." />;

  if (wishlistCount === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <Heart size={56} className="mx-auto text-gray-300" />
        <h1 className="mt-4 text-2xl font-bold">Your wishlist is empty</h1>
        <p className="mt-2 text-gray-500">Tap the heart on any product to save it for later.</p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Explore products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold md:text-3xl">
        My Wishlist{" "}
        <span className="text-base font-normal text-gray-500">
          ({wishlistCount} {wishlistCount === 1 ? "item" : "items"})
        </span>
      </h1>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {wishlistItems.map((item) => (
          <ProductCard key={item.id} product={item.product} />
        ))}
      </div>
    </div>
  );
}