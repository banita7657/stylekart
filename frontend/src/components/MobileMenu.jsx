import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useLockBodyScroll from "../hooks/useLockBodyScroll";

export default function MobileMenu({ open, onClose, categories, onLogout }) {
  const { user, isAuthenticated } = useAuth();

  if (!open) return null;

  const linkClass = ({ isActive }) =>
    `block rounded px-3 py-2 text-base ${
      isActive ? "bg-gray-100 font-semibold text-brand" : "text-gray-800 hover:bg-gray-50"
    }`;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Dark background – click it to close */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Side panel */}
      <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[85%] flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-lg font-bold">
            {isAuthenticated ? `Hi, ${user.first_name}` : "Welcome"}
          </span>
          <button type="button" onClick={onClose} aria-label="Close menu">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase text-gray-400">Shop</p>
          <NavLink to="/products" onClick={onClose} className={linkClass}>
            All Products
          </NavLink>
          {categories.map((category) => (
            <NavLink
              key={category.id}
              to={`/category/${category.slug}`}
              onClick={onClose}
              className={linkClass}
            >
              {category.name}
            </NavLink>
          ))}

          <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase text-gray-400">Account</p>
          {isAuthenticated ? (
            <>
              <NavLink to="/my-orders" onClick={onClose} className={linkClass}>
                My Orders
              </NavLink>
              <NavLink to="/cart" onClick={onClose} className={linkClass}>
                My Cart
              </NavLink>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-base text-gray-800 hover:bg-gray-50"
              >
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={onClose} className={linkClass}>
                Login
              </NavLink>
              <NavLink to="/signup" onClick={onClose} className={linkClass}>
                Sign Up
              </NavLink>
            </>
          )}
        </nav>
      </aside>
    </div>
  );
}