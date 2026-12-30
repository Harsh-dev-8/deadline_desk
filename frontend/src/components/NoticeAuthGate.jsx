import { Link } from "react-router-dom";

export default function NoticeAuthGate() {
  return (
    <main
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 24px",
        background: "#f9f7fd",
        fontFamily:
          '"Space Grotesk", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
      }}
    >
      <div
        style={{
          width: "min(460px, 100%)",
          padding: "36px 32px",
          border: "1px solid #e8e1f5",
          borderRadius: "24px",
          background: "#ffffff",
          boxShadow:
            "0 20px 50px -12px rgba(29, 18, 54, 0.14), 0 4px 16px -4px rgba(109, 63, 209, 0.08)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "3px",
            margin: "0 auto 18px",
            borderRadius: "999px",
            background: "#f0719b",
          }}
          aria-hidden="true"
        />
        <h1
          style={{
            margin: "0 0 10px",
            color: "#1d1236",
            fontSize: "26px",
            fontWeight: 700,
            letterSpacing: "-0.4px",
            lineHeight: 1.2,
          }}
        >
          Sign in to view notices
        </h1>
        <p
          style={{
            margin: "0 0 24px",
            color: "#635a7c",
            fontSize: "15px",
            fontWeight: 500,
            lineHeight: 1.55,
          }}
        >
          Please sign in to access live IGNOU notices, upcoming deadlines, and
          email alerts.
        </p>
        <Link
          to="/signin"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: "46px",
            padding: "0 24px",
            borderRadius: "12px",
            background: "#6d3fd1",
            color: "#ffffff",
            fontSize: "15px",
            fontWeight: 700,
            textDecoration: "none",
            boxShadow: "0 6px 16px -4px rgba(109, 63, 209, 0.35)",
          }}
        >
          Sign in
        </Link>
      </div>
    </main>
  );
}
