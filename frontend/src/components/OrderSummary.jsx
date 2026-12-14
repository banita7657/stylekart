import { formatPrice } from "../utils/formatPrice";

export default function OrderSummary({ itemCount, total, children }) {
  return (
    <div className="rounded-lg border bg-gray-50 p-5">
      <h2 className="mb-4 text-lg font-bold">Order Summary</h2>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-600">Items ({itemCount})</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-600">Delivery</dt>
          <dd className="font-medium text-green-700">Free</dd>
        </div>
        <div className="flex justify-between border-t pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

