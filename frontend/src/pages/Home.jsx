import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import { useCategories } from "../hooks/useCategories";
import usePageTitle from "../hooks/usePageTitle";

const CATEGORY_COLORS = [
  "bg-rose-100",
  "bg-sky-100",
  "bg-amber-100",
  "bg-emerald-100",
  "bg-violet-100",
  "bg-orange-100",
];

export default function Home() {
  usePageTitle();
  const categories = useCategories();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/products/", { params: { page_size: 8 } })
      .then((response) => setProducts(response.data.results))
      .catch(() => setError("Could not load products. Please try again later."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* 1) Hero banner */}
      <section className="bg-linear-to-r from-rose-50 via-white to-amber-50">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-4 py-14 md:py-24">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            New Season Collection
          </p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-tight md:text-6xl">
            Style that fits every day.
          </h1>
          <p className="max-w-md text-gray-600">
            Discover the latest looks for men, women and kids, delivered to your
            door with Cash on Delivery.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/products"
              className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Shop Now
            </Link>
            <Link
              to="/category/women"
              className="rounded-full border border-black px-6 py-3 text-sm font-semibold hover:bg-black hover:text-white"
            >
              Shop Women
            </Link>
          </div>
        </div>
      </section>

      {/* 2) Shop by category */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold">Shop by Category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              to={`/category/${category.slug}`}
              className={`group relative flex aspect-square items-end overflow-hidden rounded-lg p-4 ${
                CATEGORY_COLORS[index % CATEGORY_COLORS.length]
              }`}
            >
              {category.image && (
                <img
                  src={category.image}
                  alt={category.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <span className="relative rounded bg-white/90 px-3 py-1 text-sm font-semibold group-hover:text-brand">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3) New arrivals */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">New Arrivals</h2>
          <Link to="/products" className="text-sm font-semibold text-brand hover:underline">
            View all →
          </Link>
        </div>

        {loading && <Loader />}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}