import { Link, useNavigate } from "react-router-dom";
import "../css/NotFound.css";

export default function NotFound() {
  const navigate = useNavigate();

  const handleReturnHome = () => {
    navigate("/", { replace: true });
  };

  return (
    <div className="vq-not-found">
      <div className="vq-not-found-card">
        <div className="vq-not-found-code">404</div>
        <h1>Page Not Found</h1>
        <p>
          The page you are looking for does not exist or has been moved.
        </p>
        <button
          className="vq-not-found-btn"
          type="button"
          onClick={handleReturnHome}
        >
          Return Home
        </button>
      </div>
    </div>
  );
}
