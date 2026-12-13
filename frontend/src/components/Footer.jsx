import { Link } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";

export default function Footer() {
  const categories = useCategories();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 bg-gray-900 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <Link to="/" className="text-2xl font-extrabold text-white">
            Style<span className="text-brand">Kart</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed">
            Everyday fashion for men, women and kids at prices you will love.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Shop</h3>
          <ul className="space-y-2 text-sm">
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/category/${category.slug}`} className="hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">My Account</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white">Login</Link></li>
            <li><Link to="/signup" className="hover:text-white">Create Account</Link></li>
            <li><Link to="/my-orders" className="hover:text-white">My Orders</Link></li>
            <li><Link to="/cart" className="hover:text-white">My Cart</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Help</h3>
          <ul className="space-y-2 text-sm">
            <li>Payment: Cash on Delivery</li>
            <li>Email: support@stylekart.local</li>
            <li>Mon – Sat, 10 AM – 7 PM</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-500">
        © {year} StyleKart. All rights reserved.
      </div>
    </footer>
  );
}

