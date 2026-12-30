import { formatPrice } from "../utils/formatPrice";
import CouponBox from "./CouponBox";

export default function OrderSummary({ cart, children }) {
  const mrpDiscount = Number(cart.total_mrp) - Number(cart.total_price);
  const couponDiscount = Number(cart.coupon_discount);
  const totalSaved = mrpDiscount + couponDiscount;

  return (
    <div className="rounded-lg border bg-gray-50 p-5">
      <h2 className="mb-4 text-lg font-bold">Order Summary</h2>
      <CouponBox />
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-600">Items ({cart.total_items})</dt>
          <dd>{formatPrice(cart.total_mrp)}</dd>
        </div>
        {mrpDiscount > 0 && (
          <div className="flex justify-between">
            <dt className="text-gray-600">Discount on MRP</dt>
            <dd className="font-medium text-green-700">-{formatPrice(mrpDiscount)}</dd>
          </div>
        )}
        {couponDiscount > 0 && (
          <div className="flex justify-between">
            <dt className="text-gray-600">Coupon ({cart.coupon_code})</dt>
            <dd className="font-medium text-green-700">-{formatPrice(couponDiscount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-gray-600">Delivery</dt>
          <dd className="font-medium text-green-700">Free</dd>
        </div>
        <div className="flex justify-between border-t pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd>{formatPrice(cart.final_price)}</dd>
        </div>
      </dl>
      {totalSaved > 0 && (
        <p className="mt-3 text-sm font-semibold text-green-700">
          You save {formatPrice(totalSaved)} on this order
        </p>
      )}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}