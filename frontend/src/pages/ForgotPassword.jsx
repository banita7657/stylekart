import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Alert from "../components/Alert";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import { getApiErrors } from "../utils/apiErrors";
import { validateEmail } from "../utils/validators";
import usePageTitle from "../hooks/usePageTitle";


export default function ForgotPassword() {
  usePageTitle("Forgot Password");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const emailError = validateEmail(email);
    setErrors({ email: emailError });
    if (emailError) return;

    setSubmitting(true);
    try {
      const response = await api.post("/auth/password-reset/", { email: email.trim() });
      setSentMessage(response.data.detail);
    } catch (error) {
      setErrors(getApiErrors(error, "Could not send the reset link. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  if (sentMessage) {
    return (
      <AuthCard title="Check your email">
        <Alert type="success">{sentMessage}</Alert>
        <p className="text-sm text-gray-600">
          The link is valid for 1 hour. If you do not see the email, check your spam folder or try again.
        </p>
        <p className="mt-3 rounded bg-gray-100 px-3 py-2 text-xs text-gray-600">
          Development mode: the email is printed in the terminal where Django (runserver) is running.
        </p>
        <Link
          to="/login"
          className="mt-6 block w-full rounded-full bg-black py-3 text-center text-sm font-semibold text-white hover:bg-gray-800"
        >
          Back to Login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a link to reset it."
      footer={
        <>
          Remembered it?{" "}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Back to Login
          </Link>
        </>
      }
    >
      <Alert>{errors.form}</Alert>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormInput
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setErrors({});
          }}
          error={errors.email}
          autoComplete="email"
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-black py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </AuthCard>
  );
}

