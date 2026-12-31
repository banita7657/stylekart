import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CircleCheck } from "lucide-react";
import api from "../api/axios";
import Loader from "../components/Loader";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { formatDate } from "../utils/formatDate";
import { formatPrice } from "../utils/formatPrice";
import usePageTitle from "../hooks/usePageTitle";

export default function OrderSuccess() {
  usePageTitle("Order placed");
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    api
      .get(`/orders/${id}/`)
      .then((response) => {
        if (!ignore) setOrder(response.data);
      })
      .catch(() => {
        if (!ignore) setError("We could not load this order.");
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (error) {
    return (
      <div className="px-4 py-20 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/my-orders" className="mt-4 inline-block font-semibold text-brand hover:underline">
          Go to My Orders
        </Link>
      </div>
    );
  }

  if (!order) return <Loader />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-center">
      <CircleCheck size={64} className="mx-auto text-green-600" />
      <h1 className="mt-4 text-3xl font-bold">Thank you for your order!</h1>
      <p className="mt-2 text-gray-600">
        Your order <span className="font-semibold text-gray-900">#{order.id}</span> has been placed
        successfully.
      </p>

      <div className="mt-8 rounded-lg border p-5 text-left text-sm">
        <dl className="grid grid-cols-2 gap-y-3">
          <dt className="text-gray-500">Order number</dt>
          <dd className="text-right font-semibold">#{order.id}</dd>
          <dt className="text-gray-500">Order date</dt>
          <dd className="text-right">{formatDate(order.created_at)}</dd>
          <dt className="text-gray-500">Payment</dt>
          <dd className="text-right">{order.payment_method_display}</dd>
          <dt className="text-gray-500">Status</dt>
          <dd className="text-right">
            <OrderStatusBadge status={order.status} label={order.status_display} />
          </dd>
          <dt className="font-semibold">{order.is_paid ? "Amount paid" : "Amount to pay"}</dt>
          <dd className="text-right text-base font-bold">{formatPrice(order.total_amount)}</dd>
        </dl>

        <div className="mt-4 border-t pt-4">
          <p className="mb-1 font-semibold">Delivering to</p>
          <p>{order.full_name}</p>
          <p className="text-gray-600">
            {order.address_line}, {order.city}, {order.state} – {order.pincode}
          </p>
          <p className="text-gray-600">Phone: {order.phone}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to={`/my-orders/${order.id}`}
          className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          View order details
        </Link>
        <Link
          to="/products"
          className="rounded-full border border-black px-6 py-3 text-sm font-semibold hover:bg-black hover:text-white"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}