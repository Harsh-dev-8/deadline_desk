import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Home from "./components/Home";
import Footer from "./components/Footer";
import tokenStore from "./scripts/tokenStore";
import SignIn from "./pages/SignIn";
import VerifyMagicLink from "./pages/VerifyMagicLink";
import Dashboard from "./pages/Dashboard";
import NotFound from "./components/NotFound";
import NoticeAuthGate from "./components/NoticeAuthGate";

function AppRoutes() {
  const { pathname } = useLocation();
  const isAuth = pathname === "/signin"; 

  return (
    <div
      className={!isAuth ? "dd-app-shell--with-sidebar" : undefined}
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      {!isAuth && <Header />}

      <div
        className="dd-app-main"
        style={{ flex: 1, display: "flex", flexDirection: "column" }}
      >
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <Routes>
            <Route
              path="/notice"
              element={
                tokenStore.isAuthenticated() ? (
                  <Dashboard />
                ) : (
                  <NoticeAuthGate />
                )
              }
            />
            <Route path="/" element={<Home />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/verify-magic-link" element={<VerifyMagicLink />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <Footer compact={isAuth} />
      </div>
    </div>
  );
}

function App() {
  return (
    <AppRoutes />
  );
}

export default App;
