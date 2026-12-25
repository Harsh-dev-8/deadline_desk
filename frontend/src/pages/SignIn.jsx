import { loginApi } from "../auth/loginApi";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GoogleLoginButton from "../components/GoogleLoginButton";
import tokenStore from "../scripts/tokenStore";
import "../css/signIn.css";

function SignIn() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const channel = new BroadcastChannel("dd-auth");
    channel.onmessage = (e) => {
      if (e.data?.type === "AUTH_SUCCESS") {
        navigate("/notice");
      }
    };
    return () => channel.close();
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const data = new FormData(event.currentTarget);
    const email = data.get("email");

    try {
      const result = await loginApi(email);
      setMessage("Verification link sent — check your Gmail.");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = (data) => {
    if (data?.access) {
      tokenStore.setAccessToken(data.access);
    }
    navigate("/notice");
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
              Never miss a form, submission, or exam date.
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
              Enter your email to continue to DeadlineDesk.
            </p>

            {error && (
              <div className="dd-signin__error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="dd-signin__message" role="status">
                {message}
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

              <button
                type="submit"
                className="dd-signin__submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In / Sign Up"}
              </button>

              <div className="dd-signin__google-wrap">
                <span className="dd-signin__google-label" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      fill="#FFC107"
                      d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
                    />
                    <path
                      fill="#FF3D00"
                      d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
                    />
                    <path
                      fill="#4CAF50"
                      d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
                    />
                    <path
                      fill="#1976D2"
                      d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
                    />
                  </svg>
                  Continue with Google
                </span>
                <GoogleLoginButton onSuccess={handleGoogleSuccess} />
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

export default SignIn;
