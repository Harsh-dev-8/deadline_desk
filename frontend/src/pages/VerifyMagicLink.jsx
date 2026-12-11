import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyMagicLinkApi } from "../features/auth/api/apiClient";
import tokenStore from "../scripts/tokenStore";

export default function VerifyMagicLink() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const doneRef = useRef(false);
  const abortRef = useRef(null);

  useEffect(() => {
    if (doneRef.current) return;
    const token = searchParams.get("token");
    if (!token) {
      setError("Invalid or missing verification token.");
      setLoading(false);
      return;
    }

    abortRef.current = new AbortController();
    doneRef.current = true;

    verifyMagicLinkApi(token)
      .then((result) => {
        if (result.access) {
          tokenStore.setAccessToken(result.access);
          const channel = new BroadcastChannel("dd-auth");
          channel.postMessage({ type: "AUTH_SUCCESS" });
          channel.close();
          navigate("/notice", { replace: true });
        } else {
          setError(result.msg || result.message || result.detail || "Verification failed.");
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Something went wrong. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [searchParams, navigate]);

  if (loading) {
    return (
      <main className="dd-verify">
        <div className="dd-verify__card">
          <div className="dd-verify__spinner" aria-hidden="true" />
          <p>Verifying your sign-in link…</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="dd-verify">
        <div className="dd-verify__card">
          <p className="dd-verify__error" role="alert">{error}</p>
          <p>Please request a new sign-in link.</p>
        </div>
      </main>
    );
  }

  return null;
}