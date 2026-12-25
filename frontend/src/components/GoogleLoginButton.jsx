import { GoogleLogin } from "@react-oauth/google";
import { googleLoginApi } from "../auth/googleLoginApi";

export default function GoogleLoginButton({ onSuccess, onError }) {
  const handleSuccess = async (credentialResponse) => {
    try {
      const data = await googleLoginApi(credentialResponse.credential);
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
