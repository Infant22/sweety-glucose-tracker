import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "./PasswordInput";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export default function RegisterForm({
  onSwitchToLogin,
  onRegistrationSuccess,
}) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const errors = {};

    if (!name.trim()) {
      errors.name = "Please enter your name.";
    }

    if (!email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Please enter a password.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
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
      const normalizedEmail = email.trim().toLowerCase();
      await register({
        name: name.trim(),
        email: normalizedEmail,
        password,
      });
      onRegistrationSuccess(normalizedEmail);
    } catch (error) {
      setSubmitError(
        error.message || "Unable to create account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-normal text-ink">
          Create your account
        </h2>
        <p className="text-sm text-muted">
          Start keeping a calm, organized record of your glucose readings.
        </p>
      </div>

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
            htmlFor="register-name"
            className="block text-sm font-medium text-ink mb-1.5"
          >
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: "" }));
              }
            }}
            autoComplete="name"
            placeholder="Alex Rivera"
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
            className={`w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
              fieldErrors.name
                ? "border-[#b44332] focus:border-[#b44332]"
                : "border-hairline focus:border-forest"
            }`}
          />
          {fieldErrors.name ? (
            <p id="register-name-error" className="mt-1.5 text-xs text-[#b44332]" role="alert">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-ink mb-1.5"
          >
            Email address
          </label>
          <input
            id="register-email"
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
            aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
            className={`w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
              fieldErrors.email
                ? "border-[#b44332] focus:border-[#b44332]"
                : "border-hairline focus:border-forest"
            }`}
          />
          {fieldErrors.email ? (
            <p id="register-email-error" className="mt-1.5 text-xs text-[#b44332]" role="alert">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: "" }));
            }
          }}
          autoComplete="new-password"
          placeholder="At least 6 characters"
          error={fieldErrors.password}
          disabled={isSubmitting}
        />

        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
            }
          }}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={fieldErrors.confirmPassword}
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-dark focus:outline-none focus:ring-2 focus:ring-forest/40 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="pt-4 border-t border-hairline text-center text-sm text-muted">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-medium text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest focus:outline-none focus:ring-2 focus:ring-forest/40 rounded"
        >
          Sign in
        </button>
      </div>
    </div>
  );
}

