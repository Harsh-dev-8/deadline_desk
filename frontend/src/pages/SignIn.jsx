import { loginApi } from "../features/auth/api/apiClient";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GoogleLoginButton from "../components/GoogleLoginButton";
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
                className={`dd-signin__submit ${loading ? "is-loading" : ""}`}
                disabled={loading}
              >
                Sign In / Sign Up
              </button>

              <GoogleLoginButton />
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

export default SignIn;
