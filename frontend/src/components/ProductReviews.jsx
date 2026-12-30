import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/formatDate";
import Alert from "./Alert";
import Pagination from "./Pagination";
import ReviewForm from "./ReviewForm";
import StarRating from "./StarRating";

export default function ProductReviews({ slug }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const location = useLocation();
  const userId = user?.id;

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    let ignore = false;

    api
      .get(`/products/${slug}/reviews/`, { params: { page } })
      .then((response) => {
        if (ignore) return;
        setData(response.data);
        setError("");
      })
      .catch(() => {
        if (!ignore) setError("Could not load reviews. Please try again.");
      });

    return () => {
      ignore = true;
    };
  }, [slug, page, reloadKey, userId, authLoading]);

  function handleSaved(text) {
    setNotice(text);
    setPage(1);
    setReloadKey((key) => key + 1);
  }

  if (error) return <p className="mt-12 text-sm text-red-600">{error}</p>;
  if (!data) return null;

  return (
    <section className="mt-12 border-t pt-8">
      <h2 className="text-xl font-bold">Ratings &amp; Reviews</h2>

      {data.count > 0 ? (
        <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
          <StarRating value={data.average_rating} size={20} />
          <span className="text-base font-bold text-gray-900">{data.average_rating}</span>
          <span>({data.count} {data.count === 1 ? "review" : "reviews"})</span>
        </div>
      ) : (
        <p className="mt-2 text-sm text-gray-500">No reviews yet.</p>
      )}

      <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-12">
        <div>
          <Alert type="success">{notice}</Alert>
          {data.can_review ? (
            <ReviewForm
              key={data.my_review?.id ?? "new"}
              slug={slug}
              myReview={data.my_review}
              onSaved={handleSaved}
            />
          ) : isAuthenticated ? (
            <p className="rounded bg-gray-50 px-4 py-3 text-sm text-gray-600">
              You can review this product after your order is delivered.
            </p>
          ) : (
            <p className="rounded bg-gray-50 px-4 py-3 text-sm text-gray-600">
              Bought this product?{" "}
              <Link
                to="/login"
                state={{
                  from: location,
                  message: "Please log in to review this product.",
                  messageType: "info",
                }}
                className="font-semibold text-brand hover:underline"
              >
                Log in to review it
              </Link>
            </p>
          )}
        </div>

        <div>
          <ul className="divide-y">
            {data.results.map((review) => (
              <li key={review.id} className="py-4 first:pt-0">
                <StarRating value={review.rating} />
                {review.comment && (
                  <p className="mt-1 whitespace-pre-line break-words text-sm text-gray-700">{review.comment}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  {review.reviewer} · Verified buyer · {formatDate(review.created_at)}
                </p>
              </li>
            ))}
          </ul>
          <Pagination currentPage={page} totalPages={data.total_pages} onPageChange={setPage} />
        </div>
      </div>
    </section>
  );
}