import { useState } from "react";
import { Star } from "lucide-react";
import api from "../api/axios";
import { getApiErrors } from "../utils/apiErrors";
import Alert from "./Alert";

export default function ReviewForm({ slug, myReview, onSaved }) {
  const [rating, setRating] = useState(myReview?.rating || 0);
  const [comment, setComment] = useState(myReview?.comment || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(request, successText) {
    setBusy(true);
    setError("");
    try {
      await request();
      onSaved(successText);
    } catch (err) {
      const errors = getApiErrors(err, "Could not save your review. Please try again.");
      setError(errors.form || errors.rating || errors.comment);
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!rating) {
      setError("Please select a star rating.");
      return;
    }
    send(
      () => api.put(`/products/${slug}/my-review/`, { rating, comment }),
      myReview ? "Your review was updated." : "Thank you for your review!"
    );
  }

  function handleDelete() {
    if (!window.confirm("Delete your review?")) return;
    send(() => api.delete(`/products/${slug}/my-review/`), "Your review was deleted.");
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border p-5">
      <h3 className="mb-3 font-bold">{myReview ? "Edit your review" : "Write a review"}</h3>
      <Alert>{error}</Alert>

      <fieldset className="mb-4">
        <legend className="mb-1 text-sm font-medium text-gray-700">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              className="cursor-pointer rounded has-focus-visible:outline-2 has-focus-visible:outline-brand"
            >
              <input
                type="radio"
                name="rating"
                value={star}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
              />
              <span className="sr-only">{star} {star === 1 ? "star" : "stars"}</span>
              <Star
                size={28}
                aria-hidden="true"
                className={star <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="review-comment" className="mb-1 block text-sm font-medium text-gray-700">
        Your review (optional)
      </label>
      <textarea
        id="review-comment"
        rows={4}
        maxLength={1000}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        className="w-full rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
      />

      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {busy ? "Saving..." : myReview ? "Update review" : "Submit review"}
        </button>
        {myReview && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}


