import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Alert from "../components/Alert";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { getApiErrors } from "../utils/apiErrors";
import {
  getPasswordStrength,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from "../utils/validators";
 import usePageTitle from "../hooks/usePageTitle";

const EMPTY_FORM = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  confirm_password: "",
};

function validateSignup(form) {
  return {
    first_name: validateName(form.first_name, "First name"),
    last_name: validateName(form.last_name, "Last name"),
    email: validateEmail(form.email),
    password: validatePassword(form.password),
    confirm_password: validateConfirmPassword(form.password, form.confirm_password),
  };
}

function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}

export default function Signup() {
  usePageTitle("Create Account");
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/";
  const strength = getPasswordStrength(form.password);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", form: "" }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    const fieldError = validateSignup(form)[name];
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validateSignup(form);
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    setSubmitting(true);
    try {
      await signup({ ...form, email: form.email.trim() });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrors(getApiErrors(error, "Could not create your account. Please try again."));
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join StyleKart to shop the latest fashion."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-semibold text-brand hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <Alert>{errors.form}</Alert>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            label="First name"
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.first_name}
            autoComplete="given-name"
          />
          <FormInput
            label="Last name"
            name="last_name"
            value={form.last_name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.last_name}
            autoComplete="family-name"
          />
        </div>

        <FormInput
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          autoComplete="email"
        />

        <PasswordInput
          label="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          autoComplete="new-password"
        >
          {form.password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-1.5 flex-1 rounded-full ${
                      strength.score >= step ? strength.color : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Strength: <span className="font-semibold">{strength.label}</span>
              </p>
            </div>
          )}
        </PasswordInput>

        <PasswordInput
          label="Confirm password"
          name="confirm_password"
          value={form.confirm_password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirm_password}
          autoComplete="new-password"
        />

        <p className="text-xs text-gray-500">
          At least 8 characters, with a letter and a number. Avoid common passwords or your name.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-black py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? "Creating account..." : "Create Account"}
        </button>
      </form>
    </AuthCard>
  );
}

