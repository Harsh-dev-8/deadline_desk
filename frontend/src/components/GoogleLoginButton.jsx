import { GoogleLogin } from "@react-oauth/google";
import baseUrl from "../scripts/baseUrl";

export default function GoogleLoginButton({ onSuccess, onError }) {
  const handleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch(`${baseUrl.baseURL}/api/auth/google/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Google login failed");
      const data = await res.json();
      onSuccess?.(data);
    } catch (err) {
      onError?.(err);
    }
  };
  return (
    <GoogleLogin
      onSuccess={handleSuccess}
      onError={() => onError?.(new Error("Google login failed"))}
      text="continue_with"
      shape="rectangular"
      size="large"
      width="100%"
    />
  );
}
