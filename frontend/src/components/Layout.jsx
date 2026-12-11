import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* TEMPORARY header – replaced in Phase 8 */}
      <header className="flex flex-wrap items-center gap-4 border-b p-4">
        <Link to="/" className="text-xl font-bold text-brand">StyleKart</Link>
        <Link to="/products">Products</Link>
        <Link to="/category/men">Men</Link>
        <Link to="/search?q=shirt">Search "shirt"</Link>
        <Link to="/cart">Cart ({cartCount})</Link>
        <Link to="/my-orders">My Orders</Link>
        {isAuthenticated ? (
          <>
            <span>Hi, {user.first_name || user.email}</span>
            <button onClick={handleLogout} className="rounded bg-black px-3 py-1 text-white">
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="rounded bg-black px-3 py-1 text-white">Login</Link>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* TEMPORARY footer – replaced in Phase 8 */}
      <footer className="border-t p-4 text-center text-sm text-gray-500">
        © StyleKart
      </footer>
    </div>
  );
}