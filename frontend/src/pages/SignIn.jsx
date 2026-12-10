import baseUrl from "../scripts/baseUrl";
import tokenStore from "../scripts/tokenStore";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/signIn.css";

function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const data = new FormData(event.currentTarget);
    const email = data.get("email");
    const password = data.get("password");
    const remember = data.get("remember") === "on";

    const endpoint = "/user/login/";
    try {
      const res = await fetch(`${baseUrl.baseURL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });

      const result = await res.json();

      if (result.access && result.refresh) {
        // Store tokens in memory (not localStorage — XSS-safe)
        tokenStore.setTokens(result.access_token, result.refresh_token);
        // Redirect to home
        navigate("/notice");
      } else {
        setError("Invalid email or password.");
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="dd-signin">
      <div className="dd-signin__card">
        {/* Branding panel */}
        <aside className="dd-signin__brand-panel">
          <div className="dd-signin__brand">
            <span className="dd-signin__logo" aria-hidden="true">
              DD
            </span>
            <span>
              <span className="dd-signin__brand-name">DeadlineDesk</span>
              <small className="dd-signin__tagline">ALWAYS STAY ALERT</small>
            </span>
          </div>

          <div className="dd-signin__pitch">
            <p className="dd-signin__headline">Stay ahead of every deadline.</p>
            <p className="dd-signin__description">
              Track academic deadlines, student services, and important
              updates in one place, so you never miss a form, a submission, or
              an exam date.
            </p>
          </div>
        </aside>

        {/* Sign-in form panel */}
        <section
          className="dd-signin__form-panel"
          aria-labelledby="signin-title"
        >
          <div className="dd-signin__form-inner">
            <h1 id="signin-title" className="dd-signin__title">
              Sign in
            </h1>
            <p className="dd-signin__subtitle">
              Enter your account details to continue to DeadlineDesk.
            </p>

            {error && (
              <div className="dd-signin__error" role="alert">
                {error}
              </div>
            )}

            <form className="dd-signin__form" onSubmit={handleSubmit}>
              <div className="dd-signin__field">
                <label htmlFor="signin-email" className="dd-signin__label">
                  Email
                </label>
                <input
                  id="signin-email"
                  className="dd-signin__input"
                  type="email"
                  name="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div className="dd-signin__field">
                <label htmlFor="signin-password" className="dd-signin__label">
                  Password
                </label>
                <div className="dd-signin__password">
                  <input
                    id="signin-password"
                    className="dd-signin__input dd-signin__input--password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="dd-signin__toggle"
                    aria-controls="signin-password"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <label className="dd-signin__remember">
                <input
                  className="dd-signin__checkbox"
                  type="checkbox"
                  name="remember"
                />
                <span>Remember me</span>
              </label>

              <button type="submit" className="dd-signin__submit">
                Sign In
              </button>
            </form>

            <div className="dd-signin__links">
              <p className="dd-signin__register">
                New to DeadlineDesk?{" "}
                <Link to="/register" className="dd-signin__link">
                  Create an account
                </Link>
              </p>
              <Link to="/" className="dd-signin__link dd-signin__link--muted">
                Back to Home
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default SignIn;
