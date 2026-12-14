import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import { useCategories } from "../hooks/useCategories";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFound() {
  usePageTitle("Page not found");
  const navigate = useNavigate();
  const categories = useCategories();

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center md:py-24">
      <p className="text-7xl font-extrabold text-brand md:text-8xl">404</p>
      <h1 className="mt-4 text-2xl font-bold md:text-3xl">Oops! Page not found</h1>
      <p className="mt-2 text-gray-500">
        The page you are looking for does not exist or may have been moved.
      </p>

      <div className="mx-auto mt-8 max-w-md">
        <SearchBar />
      </div>

      {categories.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/category/${category.slug}`}
              className="rounded-full border border-gray-300 px-4 py-2 text-sm hover:border-black"
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-full border border-black px-6 py-3 text-sm font-semibold hover:bg-black hover:text-white"
        >
          Go back
        </button>
        <Link
          to="/"
          className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}