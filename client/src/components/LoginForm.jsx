import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm({
  onSwitchToRegister,
  initialEmail = "",
  successNotice = "",
}) {
  const { login } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const errors = {};
    if (!email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Please enter your password.";
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      setSubmitError(error.message || "Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-normal text-ink">
          Welcome back
        </h2>
        <p className="text-sm text-muted">
          Sign in to view and record your daily readings.
        </p>
      </div>

      {successNotice ? (
        <div
          role="status"
          className="rounded-xl border border-forest/20 bg-forest-tint px-4 py-3 text-sm text-forest"
        >
          {successNotice}
        </div>
      ) : null}

      {submitError ? (
        <div
          role="alert"
          className="rounded-xl border border-[#f2c9c2] bg-[#fdf2f0] px-4 py-3 text-sm text-[#b44332]"
        >
          {submitError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-ink mb-1.5"
          >
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }
            }}
            autoComplete="email"
            placeholder="you@example.com"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            className={`w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
              fieldErrors.email
                ? "border-[#b44332] focus:border-[#b44332]"
                : "border-hairline focus:border-forest"
            }`}
          />
          {fieldErrors.email ? (
            <p id="login-email-error" className="mt-1.5 text-xs text-[#b44332]" role="alert">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: "" }));
            }
          }}
          autoComplete="current-password"
          placeholder="Enter your password"
          error={fieldErrors.password}
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-dark focus:outline-none focus:ring-2 focus:ring-forest/40 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="pt-4 border-t border-hairline text-center text-sm text-muted">
        New to Sweety?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-medium text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest focus:outline-none focus:ring-2 focus:ring-forest/40 rounded"
        >
          Create an account
        </button>
      </div>
    </div>
  );
}

