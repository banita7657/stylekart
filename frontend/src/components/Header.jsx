import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Heart, LogOut, Menu, Package, ShoppingBag, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCategories } from "../hooks/useCategories";
import MobileMenu from "./MobileMenu";
import SearchBar from "./SearchBar";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const categories = useCategories();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  // Close the account dropdown when clicking anywhere outside it
  useEffect(() => {
    function handleClickOutside(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    setAccountOpen(false);
    setMenuOpen(false);
    await logout();
    navigate("/");
  }

  const navLinkClass = ({ isActive }) =>
    `block border-b-2 py-3 text-sm font-medium uppercase tracking-wide transition-colors ${
      isActive
        ? "border-brand text-brand"
        : "border-transparent text-gray-700 hover:text-brand"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* 1) Thin announcement bar */}
      <div className="bg-black py-1.5 text-center text-xs text-white">
        Cash on Delivery available on all orders
      </div>

      {/* 2) Main row: menu button, logo, search, account, wishlist, cart */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-8">
        {/* CHANGED (Phase 12): bigger tap area on phones */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="-ml-2 rounded p-2 md:hidden"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>

        <Link to="/" className="text-2xl font-extrabold tracking-tight">
          Style<span className="text-brand">Kart</span>
        </Link>

        <div className="hidden max-w-xl flex-1 md:block">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-5">
          {isAuthenticated ? (
            <div ref={accountRef} className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setAccountOpen(!accountOpen)}
                className="flex items-center gap-1 text-sm font-medium hover:text-brand"
              >
                <User size={22} />
                <span className="max-w-24 truncate">{user.first_name}</span>
                <ChevronDown size={16} />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-md border bg-white py-1 shadow-lg">
                  <Link
                    to="/my-orders"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    <Package size={16} /> My Orders
                  </Link>

                  {/* NEW: My Wishlist link in the dropdown */}
                  <Link
                    to="/wishlist"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    <Heart size={16} /> My Wishlist
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-100"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-1 text-sm font-medium hover:text-brand md:flex"
            >
              <User size={22} /> Login
            </Link>
          )}

          {/* NEW: Wishlist heart icon with count badge */}
          <Link
            to="/wishlist"
            className="relative hover:text-brand"
            aria-label={`Wishlist, ${wishlistCount} items`}
          >
            <Heart size={24} />
            {wishlistCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link to="/cart" className="relative hover:text-brand" aria-label={`Cart, ${cartCount} items`}>
            <ShoppingBag size={24} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* 3) Search bar on its own row – mobile only */}
      <div className="px-4 pb-3 md:hidden">
        <SearchBar />
      </div>

      {/* 4) Category menu – tablet and desktop */}
      <nav className="hidden border-t md:block">
        <ul className="mx-auto flex max-w-7xl gap-8 px-4">
          <li>
            <NavLink to="/products" className={navLinkClass}>
              All
            </NavLink>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <NavLink to={`/category/${category.slug}`} className={navLinkClass}>
                {category.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        categories={categories}
        onLogout={handleLogout}
      />
    </header>
  );
}

