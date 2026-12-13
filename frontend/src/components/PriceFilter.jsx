import { useState } from "react";

export default function PriceFilter({ initialMin, initialMax, onApply }) {
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (min && max && Number(min) > Number(max)) {
      setError("Min price cannot be more than max price.");
      return;
    }
    setError("");
    onApply(min, max);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide">Price (₹)</h2>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          inputMode="numeric"
          placeholder="Min"
          aria-label="Minimum price"
          value={min}
          onChange={(event) => setMin(event.target.value)}
          className="w-full rounded border px-2 py-1.5 text-sm"
        />
        <span className="text-gray-400">–</span>
        <input
          type="number"
          min="0"
          inputMode="numeric"
          placeholder="Max"
          aria-label="Maximum price"
          value={max}
          onChange={(event) => setMax(event.target.value)}
          className="w-full rounded border px-2 py-1.5 text-sm"
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        className="mt-3 w-full rounded bg-black py-2 text-sm font-semibold text-white hover:bg-gray-800"
      >
        Apply
      </button>
    </form>
  );
}

