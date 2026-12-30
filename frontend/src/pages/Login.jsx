import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Alert from "../components/Alert";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { getApiErrors } from "../utils/apiErrors";
import { validateEmail } from "../utils/validators";
import usePageTitle from "../hooks/usePageTitle";


function validateLogin(form) {
  return {
    email: validateEmail(form.email),
    password: form.password ? "" : "Password is required.",
  };
}

export default function Login() {
  usePageTitle("Login");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/";
  const message = location.state?.message;
  const messageType = location.state?.messageType || "success";

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", form: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validateLogin(form);
    setErrors(newErrors);
    if (newErrors.email || newErrors.password) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrors(getApiErrors(error, "Login failed. Please try again."));
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your StyleKart account."
      footer={
        <>
          New to StyleKart?{" "}
          <Link to="/signup" state={location.state} className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {message && <Alert type={messageType}>{message}</Alert>}
      <Alert>{errors.form}</Alert>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormInput
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />

        <div>
          <PasswordInput
            label="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="current-password"
          />
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="text-sm font-medium text-brand hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-black py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? "Logging in..." : "Log In"}
        </button>
      </form>
    </AuthCard>
  );
}