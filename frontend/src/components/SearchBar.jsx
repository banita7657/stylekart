import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";

export default function SearchBar({ onSearch }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    if (onSearch) onSearch();
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search for shirts, jeans, shoes..."
        aria-label="Search products"
        className="w-full rounded-full border border-gray-300 bg-gray-50 py-2 pl-4 pr-11 text-sm outline-none transition focus:border-black focus:bg-white"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full p-2 text-gray-500 hover:text-black"
      >
        <Search size={18} />
      </button>
    </form>
  );
}