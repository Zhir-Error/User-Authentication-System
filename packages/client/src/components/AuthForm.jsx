import { useState } from "react";
import { authApi } from "../api/auth.js";

export function AuthForm({ mode, onModeChange, onAuthenticated }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isRegistering = mode === "register";

  function switchMode(nextMode) {
    setError("");
    setPassword("");
    setName("");
    onModeChange(nextMode);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = isRegistering
        ? await authApi.register({ name: name.trim(), email: email.trim(), password })
        : await authApi.login({ email: email.trim(), password });

      await onAuthenticated(response.data.user);
    } catch (requestError) {
      setError(requestError.message || "Unable to complete your request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="card-kicker">
        <span className="kicker-dot" />
        {isRegistering ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}
      </div>

      <h1 id="auth-title">
        {isRegistering ? "A clear start." : "Good to see you."}
      </h1>
      <p className="auth-subtitle">
        {isRegistering
          ? "Create your Aster ID and keep your digital space close."
          : "Sign in to your secure space and pick up where you left off."}
      </p>

      <div className="auth-mode-switch" role="group" aria-label="Authentication type">
        <button
          type="button"
          className={!isRegistering ? "mode-active" : ""}
          onClick={() => switchMode("login")}
          aria-pressed={!isRegistering}
        >
          Sign in
        </button>
        <button
          type="button"
          className={isRegistering ? "mode-active" : ""}
          onClick={() => switchMode("register")}
          aria-pressed={isRegistering}
        >
          Create account
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {isRegistering && (
          <label className="form-field">
            <span>Full name</span>
            <input
              autoComplete="name"
              name="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={60}
              placeholder="How should we address you?"
              required
            />
          </label>
        )}

        <label className="form-field">
          <span>Email address</span>
          <input
            autoComplete="email"
            name="email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={254}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <div className="password-input-wrap">
            <input
              autoComplete={isRegistering ? "new-password" : "current-password"}
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={isRegistering ? 12 : 1}
              maxLength={72}
              placeholder={isRegistering ? "At least 12 characters" : "Enter your password"}
              required
            />
            <button
              className="password-toggle"
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {isRegistering && (
            <small className="field-hint">Use 12 or more characters. A longer passphrase is easier to remember.</small>
          )}
        </label>

        {error && (
          <div className="form-alert" role="alert">
            <span aria-hidden="true">!</span>
            <p>{error}</p>
          </div>
        )}

        <button
          className="submit-button"
          type="submit"
          disabled={submitting || !email.trim() || !password || (isRegistering && !name.trim())}
        >
          <span>{submitting ? "Please wait..." : isRegistering ? "Create secure account" : "Sign in securely"}</span>
          {!submitting && <span className="submit-arrow" aria-hidden="true">↗</span>}
        </button>
      </form>

      <div className="card-footnote">
        <span className="tiny-lock" aria-hidden="true">⌑</span>
        <span>Your session is held in an HttpOnly cookie and verified by the server.</span>
      </div>

      <p className="mode-prompt">
        {isRegistering ? "Already have an account?" : "New to Aster ID?"}
        {" "}
        <button type="button" onClick={() => switchMode(isRegistering ? "login" : "register")}>
          {isRegistering ? "Sign in" : "Create an account"}
        </button>
      </p>
    </section>
  );
}
