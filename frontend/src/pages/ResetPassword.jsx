import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Alert from "../components/Alert";
import AuthCard from "../components/AuthCard";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { getApiErrors } from "../utils/apiErrors";
import { validateConfirmPassword, validatePassword } from "../utils/validators";
import usePageTitle from "../hooks/usePageTitle";


export default function ResetPassword() {
  usePageTitle("Reset Password");
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  const [form, setForm] = useState({ new_password: "", confirm_password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", form: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {
      new_password: validatePassword(form.new_password),
      confirm_password: validateConfirmPassword(form.new_password, form.confirm_password),
    };
    setErrors(newErrors);
    if (newErrors.new_password || newErrors.confirm_password) return;

    setSubmitting(true);
    try {
      await api.post("/auth/password-reset/confirm/", { uid, token, ...form });
      if (isAuthenticated) await logout();
      navigate("/login", {
        replace: true,
        state: { message: "Your password has been reset. Please log in with your new password." },
      });
    } catch (error) {
      setErrors(getApiErrors(error, "Could not reset your password. Please try again."));
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title="Set a new password" subtitle="Choose a strong password you have not used before.">
      {errors.form && (
        <Alert>
          {errors.form}{" "}
          <Link to="/forgot-password" className="font-semibold underline">
            Request a new link
          </Link>
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <PasswordInput
          label="New password"
          name="new_password"
          value={form.new_password}
          onChange={handleChange}
          error={errors.new_password}
          autoComplete="new-password"
        />
        <PasswordInput
          label="Confirm new password"
          name="confirm_password"
          value={form.confirm_password}
          onChange={handleChange}
          error={errors.confirm_password}
          autoComplete="new-password"
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-black py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Reset Password"}
        </button>
      </form>
    </AuthCard>
  );
}