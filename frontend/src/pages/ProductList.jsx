import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import api from "../api/axios";
import Loader from "../components/Loader";
import Pagination from "../components/Pagination";
import PriceFilter from "../components/PriceFilter";
import ProductCard from "../components/ProductCard";
import SizeFilter from "../components/SizeFilter";
import { useCategories } from "../hooks/useCategories";
import usePageTitle from "../hooks/usePageTitle";

const SORT_OPTIONS = [
  { value: "-created_at", label: "Newest First" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

export default function ProductList() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const categories = useCategories();
  const [showFilters, setShowFilters] = useState(false);
  const [result, setResult] = useState({ key: null, data: null, error: "" });

  const query = searchParams.get("q") || "";
  const ordering = searchParams.get("ordering") || "-created_at";
  const minPrice = searchParams.get("min_price") || "";
  const maxPrice = searchParams.get("max_price") || "";

  const size = searchParams.get("size") || "";
  const inStock = searchParams.get("in_stock") === "true";

  const currentPage = Number(searchParams.get("page") || 1);

  const requestKey = [slug, query, ordering, minPrice, maxPrice, size, inStock, currentPage].join("|");
  const loading = result.key !== requestKey;

  useEffect(() => {
    let ignore = false;

    const params = { page: currentPage, ordering };
    if (slug) params.category = slug;
    if (query) params.search = query;
    if (minPrice) params.min_price = minPrice;
    if (maxPrice) params.max_price = maxPrice;
    if (size) params.size = size;
    if (inStock) params.in_stock = true;

    api
      .get("/products/", { params })
      .then((response) => {
        if (!ignore) setResult({ key: requestKey, data: response.data, error: "" });
      })
      .catch((error) => {
        if (ignore) return;
        const message =
          error.response?.status === 404
            ? "This page does not exist."
            : "Could not load products. Please try again.";
        setResult({ key: requestKey, data: null, error: message });
      });

    return () => {
      ignore = true;
    };
    }, [requestKey, slug, query, ordering, minPrice, maxPrice, size, inStock, currentPage]);

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!("page" in changes)) next.delete("page");
    setSearchParams(next);
  }

  function handlePageChange(page) {
    updateParams({ page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearFilters() {
    updateParams({ min_price: "", max_price: "", size: "", in_stock: "" });
  }

  const categoryName = categories.find((category) => category.slug === slug)?.name;
  let title = "All Products";
  if (slug) title = categoryName || slug;
  if (query) title = `Search results for "${query}"`;
  usePageTitle(title);

  const hasFilters = Boolean(minPrice || maxPrice || size || inStock);
  const data = result.data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-gray-500">
        <Link to="/" className="hover:text-black">Home</Link>
        <span className="mx-1">/</span>
        <span className="text-gray-900">{title}</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
          {!loading && data && (
            <p className="mt-1 text-sm text-gray-500">
              {data.count} {data.count === 1 ? "product" : "products"}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 rounded border px-3 py-2 text-sm lg:hidden"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>

          <label htmlFor="sort" className="sr-only">Sort products</label>
          <select
            id="sort"
            value={ordering}
            onChange={(event) => updateParams({ ordering: event.target.value })}
            className="rounded border px-3 py-2 text-sm"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside
          className={`${showFilters ? "block" : "hidden"} space-y-6 rounded-lg border p-4 lg:block lg:border-0 lg:p-0`}
        >
          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide">Categories</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  to="/products"
                  className={!slug ? "font-semibold text-brand" : "text-gray-700 hover:text-brand"}
                >
                  All Products
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/category/${category.slug}`}
                    className={
                      category.slug === slug
                        ? "font-semibold text-brand"
                        : "text-gray-700 hover:text-brand"
                    }
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <PriceFilter
            key={`${minPrice}|${maxPrice}`}
            initialMin={minPrice}
            initialMax={maxPrice}
            onApply={(min, max) => {
              updateParams({ min_price: min, max_price: max });
              setShowFilters(false);
            }}
          />

                 <SizeFilter
            key={`${slug}|${query}`}
            category={slug}
            search={query}
            selected={size ? size.split(",") : []}
            onChange={(sizes) => updateParams({ size: sizes.join(",") })}
          />

          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide">Availability</h2>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(event) => updateParams({ in_stock: event.target.checked ? "true" : "" })}
                className="h-4 w-4 accent-brand"
              />
              In stock only
            </label>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-medium text-brand hover:underline"
            >
              Clear filters
            </button>
          )}
        </aside>

        <section>
          {loading && <Loader />}

          {!loading && result.error && <p className="text-red-600">{result.error}</p>}

          {!loading && data && data.results.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-lg font-semibold">No products found</p>
              <p className="mt-1 text-gray-500">Try a different search or remove some filters.</p>
              <Link
                to="/products"
                className="mt-4 inline-block rounded-full bg-black px-5 py-2 text-sm font-semibold text-white"
              >
                Browse all products
              </Link>
            </div>
          )}

          {!loading && data && data.results.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
                {data.results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                currentPage={data.current_page}
                totalPages={data.total_pages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}