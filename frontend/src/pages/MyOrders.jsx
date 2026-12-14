import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Package } from "lucide-react";
import api from "../api/axios";
import Loader from "../components/Loader";
import OrderStatusBadge from "../components/OrderStatusBadge";
import Pagination from "../components/Pagination";
import { formatDate } from "../utils/formatDate";
import { formatPrice } from "../utils/formatPrice";
import usePageTitle from "../hooks/usePageTitle";

const PAGE_SIZE = 12; // must match PAGE_SIZE in backend/config/settings.py

export default function MyOrders() {
  usePageTitle("My Orders");
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Number(searchParams.get("page") || 1);
  const [result, setResult] = useState({ page: null, data: null, error: "" });
  const loading = result.page !== currentPage;

  useEffect(() => {
    let ignore = false;
    api
      .get("/orders/", { params: { page: currentPage } })
      .then((response) => {
        if (!ignore) setResult({ page: currentPage, data: response.data, error: "" });
      })
      .catch(() => {
        if (!ignore) setResult({ page: currentPage, data: null, error: "Could not load your orders." });
      });
    return () => {
      ignore = true;
    };
  }, [currentPage]);

  function handlePageChange(page) {
    setSearchParams({ page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const orders = result.data?.results || [];
  const totalPages = result.data ? Math.ceil(result.data.count / PAGE_SIZE) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold md:text-3xl">My Orders</h1>

      {loading && <Loader />}
      {!loading && result.error && <p className="text-red-600">{result.error}</p>}

      {!loading && !result.error && orders.length === 0 && (
        <div className="py-16 text-center">
          <Package size={56} className="mx-auto text-gray-300" />
          <p className="mt-4 text-lg font-semibold">You have not placed any orders yet</p>
          <Link
            to="/products"
            className="mt-6 inline-block rounded-full bg-black px-6 py-3 text-sm font-semibold text-white"
          >
            Start shopping
          </Link>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <>
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order.id} className="rounded-lg border p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">Order #{order.id}</p>
                    <p className="text-sm text-gray-500">Placed on {formatDate(order.created_at)}</p>
                  </div>
                  <OrderStatusBadge status={order.status} label={order.status_display} />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-sm">
                  <p className="text-gray-600">
                    {order.items_count} {order.items_count === 1 ? "item" : "items"} ·{" "}
                    <span className="font-semibold text-gray-900">{formatPrice(order.total_amount)}</span>
                  </p>
                  <Link to={`/my-orders/${order.id}`} className="font-semibold text-brand hover:underline">
                    View details →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
        </>
      )}
    </div>
  );
}