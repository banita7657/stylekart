import { Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ product }) {
  return (
    <div className="group relative">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-gray-100">
          {product.main_image ? (
            <img
              src={product.main_image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              No image
            </div>
          )}

          {!product.in_stock && (
            <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-xs font-semibold text-gray-700">
              Out of stock
            </span>
          )}
        </div>

        <div className="mt-2 space-y-0.5">
          <p className="text-xs uppercase tracking-wide text-gray-500">{product.category?.name}</p>
          <h3 className="line-clamp-1 text-sm font-medium text-gray-900 group-hover:text-brand">
            {product.name}
          </h3>
          <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
        </div>
      </Link>

      <WishlistButton productId={product.id} className="absolute right-2 top-2" />
    </div>
  );
}
