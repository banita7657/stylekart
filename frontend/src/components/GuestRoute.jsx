import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

export default function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader />;
  }

  if (isAuthenticated) {
    const goTo = location.state?.from?.pathname || "/";
    return <Navigate to={goTo} replace />;
  }

  return <Outlet />;
}