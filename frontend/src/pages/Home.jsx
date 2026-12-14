import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import { useCategories } from "../hooks/useCategories";
import usePageTitle from "../hooks/usePageTitle";
import heroBanner from "../assets/hero-banner.png";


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
      <section className="bg-rose-50">
        {/* Tablet & desktop: the full designed banner image */}
        <div className="relative mx-auto hidden max-w-[1672px] md:block">
          <img
            src={heroBanner}
            alt="New season collection – Style that fits every day. Shop now or shop women."
            width="1672"
            height="941"
            className="block h-auto w-full"
          />

          {/* Invisible clickable areas on top of the buttons drawn in the image */}
          <Link
            to="/products"
            aria-label="Shop now"
            className="absolute left-[4.5%] top-[70.9%] h-[8.3%] w-[16.6%] rounded-full transition hover:bg-white/15"
          />
          <Link
            to="/category/women"
            aria-label="Shop women"
            className="absolute left-[22.8%] top-[70.9%] h-[8.3%] w-[16.1%] rounded-full transition hover:bg-black/5"
          />
        </div>

        {/* Phone: real text + the photo part of the banner */}
        <div className="md:hidden">
          <div className="flex flex-col items-start gap-4 px-4 pt-8 pb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              New Season Collection
            </p>
            <h1 className="text-4xl font-extrabold leading-tight">
              Style that fits <span className="text-brand">every day.</span>
            </h1>
            <p className="text-gray-600">
              Discover the latest looks for men, women and kids, delivered to your
              door with Cash on Delivery.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/products"
                className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Shop Now →
              </Link>
              <Link
                to="/category/women"
                className="rounded-full border border-black px-6 py-3 text-sm font-semibold"
              >
                Shop Women
              </Link>
            </div>
          </div>

          <img
            src={heroBanner}
            alt=""
            className="aspect-[4/5] w-full object-cover object-right"
          />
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