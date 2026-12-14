import { useEffect, useState } from "react";
import { authApi } from "./api/auth.js";
import { AuthForm } from "./components/AuthForm.jsx";

function Brand({ light = false }) {
  return (
    <a className={"brand" + (light ? " brand-light" : "")} href="/" aria-label="Aster ID home">
      <span className="brand-symbol" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path d="M20 3.8 33.2 9v10.5c0 8.4-5.1 13.3-13.2 17-8.1-3.7-13.2-8.6-13.2-17V9L20 3.8Z" stroke="currentColor" strokeWidth="1.7" />
          <path d="M13.8 22.2 18 26.3l8.5-10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-word">aster<span>ID</span></span>
    </a>
  );
}

function formatDate(value) {
  if (!value) return "Today";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Today";
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "A";
}

function AuthLayout({ mode, onModeChange, onAuthenticated, notice }) {
  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="visual-top">
          <Brand light />
          <span className="visual-meta">IDENTITY, REIMAGINED <i /></span>
        </div>

        <div className="visual-content">
          <div className="visual-overline"><span /> A MORE THOUGHTFUL WAY TO SIGN IN</div>
          <h2>Your identity.<br /><em>In good hands.</em></h2>
          <p>A secure space should feel simple. Aster ID protects your account quietly, so you can focus on what matters.</p>

          <div className="security-art" aria-hidden="true">
            <div className="art-ring ring-outer" />
            <div className="art-ring ring-middle" />
            <div className="art-ring ring-inner" />
            <div className="art-glow" />
            <div className="art-shield">
              <svg viewBox="0 0 110 126" fill="none">
                <path d="M55 5 99 22v35c0 29-17 48-44 63C28 105 11 86 11 57V22L55 5Z" stroke="currentColor" strokeWidth="1.3" />
                <path d="M35 62 49 76l28-32" stroke="#C8E9D5" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="shield-spark spark-one" />
              <span className="shield-spark spark-two" />
            </div>
            <span className="art-orbit-label label-one">PRIVATE BY DESIGN</span>
            <span className="art-orbit-label label-two">YOUR SPACE · YOURS ONLY</span>
            <span className="art-dot dot-one" />
            <span className="art-dot dot-two" />
          </div>
        </div>

        <div className="visual-bottom">
          <div className="visual-trust">
            <span className="trust-icon">✓</span>
            <span>Designed with privacy at its core</span>
          </div>
          <span className="visual-version">ASTER ID / 01.26</span>
        </div>
      </section>

      <section className="auth-side">
        <header className="mobile-brand"><Brand /></header>
        <div className="auth-side-inner">
          {notice && <div className="connection-notice" role="status">{notice}</div>}
          <AuthForm
            mode={mode}
            onModeChange={onModeChange}
            onAuthenticated={onAuthenticated}
          />
        </div>
        <footer className="auth-footer">
          <span>© {new Date().getFullYear()} ASTER ID</span>
          <span>BUILT FOR A MORE PRIVATE WEB</span>
        </footer>
      </section>
    </main>
  );
}

function SecurityItem({ title, description, status = "Protected" }) {
  return (
    <div className="security-item">
      <span className="security-check" aria-hidden="true">✓</span>
      <div className="security-copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <span className="security-state">{status}</span>
    </div>
  );
}

function AccountDashboard({ user, account, onSignOut, signingOut, error }) {
  const name = account?.account?.name || user.name;
  const email = account?.account?.email || user.email;
  const memberSince = formatDate(account?.account?.memberSince || user.createdAt);

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Brand />
        <div className="dashboard-header-right">
          <span className="session-indicator"><i /> SECURE SESSION ACTIVE</span>
          <span className="header-divider" />
          <div className="header-user">
            <span className="avatar avatar-small">{getInitials(name)}</span>
            <span>{name}</span>
          </div>
          <button className="signout-button" type="button" onClick={onSignOut} disabled={signingOut}>
            {signingOut ? "Signing out..." : "Sign out"} <span aria-hidden="true">↗</span>
          </button>
        </div>
      </header>

      <div className="dashboard-wrap">
        <div className="dashboard-breadcrumb">
          <span>ASTER ID</span><b>/</b><span>YOUR SPACE</span>
        </div>

        <section className="dashboard-heading">
          <div>
            <div className="section-kicker"><span /> PRIVATE ACCOUNT SPACE</div>
            <h1>Welcome in, <em>{name.split(" ")[0]}.</em></h1>
            <p>Your identity is verified. This area is available only while your session is active.</p>
          </div>
          <div className="account-badge">
            <span className="badge-check">✓</span>
            <span><b>Identity verified</b><small>Protected session</small></span>
          </div>
        </section>

        {error && <div className="dashboard-error" role="alert">{error}</div>}

        <section className="dashboard-grid">
          <article className="welcome-card">
            <div className="welcome-card-top">
              <span className="card-label">YOUR ASTER ID</span>
              <span className="secure-tag"><i /> PRIVATE</span>
            </div>
            <div className="welcome-card-body">
              <div className="welcome-avatar">{getInitials(name)}</div>
              <div>
                <h2>{name}</h2>
                <p>{email}</p>
              </div>
            </div>
            <div className="welcome-card-bottom">
              <span>MEMBER SINCE</span>
              <b>{memberSince}</b>
            </div>
            <div className="welcome-watermark" aria-hidden="true">A</div>
          </article>

          <article className="session-card">
            <div className="card-label">SESSION OVERVIEW</div>
            <div className="session-state">
              <span className="session-pulse"><i /></span>
              <div>
                <strong>You're securely signed in.</strong>
                <p>Your protected account session is active.</p>
              </div>
            </div>
            <div className="session-divider" />
            <div className="session-detail">
              <span>Authentication method</span>
              <b>JWT · HttpOnly cookie</b>
            </div>
            <div className="session-detail">
              <span>Access token lifetime</span>
              <b>15 minutes</b>
            </div>
            <div className="session-detail">
              <span>Route protection</span>
              <b className="green-value">Active</b>
            </div>
          </article>
        </section>

        <section className="security-panel">
          <div className="security-panel-heading">
            <div>
              <div className="section-kicker"><span /> SECURITY AT A GLANCE</div>
              <h2>Quietly protected.</h2>
              <p>The security controls applied to your account session.</p>
            </div>
            <span className="security-score"><b>04</b><small>CONTROLS</small></span>
          </div>

          <div className="security-list">
            <SecurityItem title="Password protection" description="Password stored as a one-way bcrypt hash." />
            <SecurityItem title="Private session cookie" description="HttpOnly and SameSite cookie; inaccessible to page scripts." />
            <SecurityItem title="Signed session token" description="JWT signature, issuer, audience, and expiry verified." />
            <SecurityItem title="Protected account route" description="Current session is checked against your account record." />
          </div>
        </section>

        <section className="privacy-note">
          <div className="privacy-note-icon">✳</div>
          <div>
            <strong>Your privacy is part of the experience.</strong>
            <p>Aster ID never displays your password or exposes your session token to this page.</p>
          </div>
          <span>KEEP IT<br />PERSONAL ↗</span>
        </section>

        <footer className="dashboard-footer">
          <Brand />
          <span>YOUR IDENTITY, THOUGHTFULLY PROTECTED.</span>
          <span>ASTER ID · {new Date().getFullYear()}</span>
        </footer>
      </div>
    </main>
  );
}

export default function App() {
  const [mode, setMode] = useState("login");
  const [user, setUser] = useState(null);
  const [account, setAccount] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [startingError, setStartingError] = useState("");
  const [actionError, setActionError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function restoreSession() {
      try {
        const response = await authApi.me(controller.signal);
        setUser(response.data.user);

        const privateResponse = await authApi.privateAccount(controller.signal);
        setAccount(privateResponse.data);
      } catch (error) {
        if (error.name !== "AbortError" && error.status === 401) {
          setUser(null);
          setAccount(null);
        } else if (error.name !== "AbortError") {
          setStartingError(error.message || "The authentication service is unavailable.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setInitializing(false);
        }
      }
    }

    restoreSession();
    return () => controller.abort();
  }, []);

  async function handleAuthenticated(nextUser) {
    setUser(nextUser);
    setActionError("");
    setStartingError("");

    try {
      const response = await authApi.privateAccount();
      setAccount(response.data);
    } catch (error) {
      setUser(null);
      setAccount(null);
      setActionError(error.message || "Your account could not be loaded.");
      throw error;
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setActionError("");

    try {
      await authApi.logout();
      setUser(null);
      setAccount(null);
      setMode("login");
    } catch (error) {
      if (error.status === 401) {
        setUser(null);
        setAccount(null);
        setMode("login");
      } else {
        setActionError(error.message || "Unable to sign out. Please try again.");
      }
    } finally {
      setSigningOut(false);
    }
  }

  if (initializing) {
    return (
      <main className="startup-screen">
        <Brand />
        <span className="startup-orbit" />
        <p>Checking your private space...</p>
      </main>
    );
  }

  if (user) {
    return (
      <AccountDashboard
        user={user}
        account={account}
        onSignOut={handleSignOut}
        signingOut={signingOut}
        error={actionError || startingError}
      />
    );
  }

  return (
    <AuthLayout
      mode={mode}
      onModeChange={setMode}
      onAuthenticated={handleAuthenticated}
      notice={startingError}
    />
  );
}
