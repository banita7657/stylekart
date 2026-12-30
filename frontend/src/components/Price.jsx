import { formatPrice } from "../utils/formatPrice";

export default function Price({ product, className = "text-sm" }) {
  const hasDiscount = product.discount_percent > 0;

  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className="font-semibold">{formatPrice(product.price)}</span>
      {hasDiscount && (
        <>
          <span className="text-[0.8em] text-gray-500">
            <span className="sr-only">MRP </span>
            <del>{formatPrice(product.mrp)}</del>
          </span>
          <span className="text-[0.8em] font-semibold text-green-700">
            {product.discount_percent}% off
          </span>
        </>
      )}
    </p>
  );
}

