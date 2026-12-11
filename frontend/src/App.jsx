import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Home from "./components/Home";
import Footer from "./components/Footer";
import tokenStore from "./scripts/tokenStore";
import SignIn from "./pages/SignIn";
import VerifyMagicLink from "./pages/VerifyMagicLink";
import Assignments from "./pages/Assignments";
import Dashboard from "./pages/Dashboard";
import NotFound from "./components/NotFound";

function AppRoutes() {
  const { pathname } = useLocation();
  const isAuth = pathname === "/signin" || pathname === "/register";

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {!isAuth && <Header />}

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Routes>
          <Route
            path="/notice"
            element={
              tokenStore.isAuthenticated() ? (
                <Dashboard />
              ) : (
                <Home />
              )
            }
          />
          <Route path="/" element={<Home />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/verify-magic-link" element={<VerifyMagicLink />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <Footer compact={isAuth} />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
