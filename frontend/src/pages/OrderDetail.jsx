import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, ChevronLeft } from "lucide-react";
import api from "../api/axios";
import Loader from "../components/Loader";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { formatDate } from "../utils/formatDate";
import { formatPrice } from "../utils/formatPrice";
import usePageTitle from "../hooks/usePageTitle";
import { payOnline } from "../utils/razorpay";

const STEPS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];
const STEP_LABELS = {
  PENDING: "Placed",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
};

function StatusTracker({ status }) {
  if (status === "CANCELLED") {
    return (
      <p className="rounded bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
        This order was cancelled.
      </p>
    );
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <ol className="flex items-start">
      {STEPS.map((step, index) => {
        const done = index <= currentIndex;
        return (
          <li key={step} className="flex flex-1 items-start last:flex-none">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  done ? "bg-brand text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                {done ? <Check size={16} /> : index + 1}
              </span>
              <span className={`mt-1 text-xs ${done ? "font-semibold text-gray-900" : "text-gray-500"}`}>
                {STEP_LABELS[step]}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`mx-1 mt-4 h-0.5 flex-1 sm:mx-2 ${
                  index < currentIndex ? "bg-brand" : "bg-gray-200"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  usePageTitle(`Order #${id}`);
  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");




  useEffect(() => {
    let ignore = false;
    api
      .get(`/orders/${id}/`)
      .then((response) => {
        if (!ignore) setOrder(response.data);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.response?.status === 404) setNotFound(true);
        else setError("Could not load this order. Please try again.");
      });
    return () => {
      ignore = true;
    };
  }, [id]);

    async function handlePay() {
    setPayError("");
    setPaying(true);
    try {
      const paid = await payOnline(order);
      if (!paid) setPayError("Payment was not completed.");
      const response = await api.get(`/orders/${id}/`);
      setOrder(response.data);
    } catch (err) {
      setPayError(err.response?.data?.detail || "Could not start the payment. Please try again.");
    } finally {
      setPaying(false);
    }
  }
  
  if (notFound) {
    return (
      <div className="px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Order not found</h1>
        <Link to="/my-orders" className="mt-4 inline-block font-semibold text-brand hover:underline">
          Back to My Orders
        </Link>
      </div>
    );
  }
  if (error) return <p className="px-4 py-20 text-center text-red-600">{error}</p>;
  if (!order) return <Loader />;
  const isOnline = order.payment_method === "RAZORPAY";
  const needsPayment = isOnline && !order.is_paid && order.status !== "CANCELLED";


  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link to="/my-orders" className="mb-4 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-black">
        <ChevronLeft size={16} /> Back to My Orders
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Order #{order.id}</h1>
          <p className="text-sm text-gray-500">Placed on {formatDate(order.created_at, true)}</p>
        </div>
        <OrderStatusBadge status={order.status} label={order.status_display} />
      </div>


      {needsPayment && (
        <section className="mb-6 rounded-lg border border-orange-300 bg-orange-50 p-5 text-sm">
          <p className="font-semibold">Payment pending</p>
          <p className="mt-1 text-gray-600">
            Pay {formatPrice(order.total_amount)} to confirm this order. Unpaid orders are cancelled
            after some time.
          </p>
          {payError && <p role="alert" className="mt-2 text-red-700">{payError}</p>}
          <button
            type="button"
            onClick={handlePay}
            disabled={paying}
            className="mt-4 rounded-full bg-brand px-6 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:bg-gray-300"
          >
            {paying ? "Please wait..." : "Pay Now"}
          </button>
        </section>
      )}


      <section className="mb-6 rounded-lg border p-5">
        <StatusTracker status={order.status} />
      </section>

      <section className="mb-6 rounded-lg border p-5">
        <h2 className="mb-3 font-bold">Items</h2>
        <ul className="divide-y">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
                {item.image && <img src={item.image} alt={item.product_name} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1 text-sm">
                {item.product_slug ? (
                  <Link to={`/product/${item.product_slug}`} className="font-medium hover:text-brand">
                    {item.product_name}
                  </Link>
                ) : (
                  <p className="font-medium">{item.product_name}</p>
                )}
                <p className="text-gray-500">
                  {item.size && `Size ${item.size} · `}
                  {item.quantity} × {formatPrice(item.price)}
                </p>
              </div>
              <p className="text-sm font-semibold">{formatPrice(item.subtotal)}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border p-5 text-sm">
          <h2 className="mb-2 font-bold">Delivery Address</h2>
          <p className="font-medium">{order.full_name}</p>
          <p className="text-gray-600">
            {order.address_line}, {order.city}, {order.state} – {order.pincode}
          </p>
          <p className="text-gray-600">Phone: {order.phone}</p>
        </section>

        <section className="rounded-lg border p-5 text-sm">
          <h2 className="mb-2 font-bold">Payment</h2>
          <p className="text-gray-600">
            {order.payment_method_display}
            {isOnline && (order.is_paid ? " (Paid)" : " (Not paid)")}
          </p>
            {Number(order.discount_amount) > 0 && (
            <div className="mt-3 space-y-1 border-t pt-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Items total</span>
                <span>{formatPrice(order.items_total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Coupon ({order.coupon_code})</span>
                <span className="font-medium text-green-700">-{formatPrice(order.discount_amount)}</span>
              </div>
            </div>
          )}
          
          <div className="mt-3 flex justify-between border-t pt-3 text-base font-bold">
            <span>Total</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </section>
      </div>
    </div>
  );
}