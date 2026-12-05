import { Component, Suspense, lazy, useEffect } from "react";
import { Routes, Route, useLocation, Link } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import AuthModal from "./components/AuthModal.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { Toasts, GlobalModal, CompareTray } from "./components/Overlays.jsx";
import { useApp } from "./context/AppContext.jsx";
import Home from "./pages/Home.jsx";
const Packages = lazy(() => import("./pages/Packages.jsx"));
const PackageDetails = lazy(() => import("./pages/PackageDetails.jsx"));
const Destinations = lazy(() => import("./pages/Destinations.jsx"));
const Customize = lazy(() => import("./pages/Customize.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Admin = lazy(() => import("./pages/admin/Admin.jsx")); // admin code is only downloaded by admins

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// A render crash in one page shows a friendly message instead of a blank screen.
class ErrorBoundary extends Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error("UI crash:", err); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <section className="section"><div className="container"><div className="panel-card" style={{ textAlign: "center", padding: 40 }}>
        <h2>Something went wrong on this page</h2>
        <p style={{ color: "var(--text-secondary)", margin: "8px 0 18px" }}>Please reload. If it keeps happening, contact support.</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload page</button>
      </div></div></section>
    );
  }
}

const PageLoading = () => <section className="section"><div className="container"><div className="page-skeleton" aria-busy="true"><span></span><span></span><span></span></div></div></section>;

function NotFound() {
  return (
    <section className="section"><div className="container" style={{ textAlign: "center" }}>
      <h1>Page not found</h1><p style={{ margin: "10px 0 20px" }}>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-primary">Back to Home</Link>
    </div></section>
  );
}

export default function App() {
  const { catalog, catalogError } = useApp();
  return (
    <>
      <ScrollToTop />
      <Header />
      {catalogError ? (
        <section className="section"><div className="container"><div className="panel-card" style={{ textAlign: "center", padding: 40 }}>
          <h2>We couldn't load the catalog</h2><p style={{ color: "var(--text-secondary)", marginTop: 8 }}>{catalogError}</p>
        </div></div></section>
      ) : !catalog ? (
        <PageLoading />
      ) : (
        <ErrorBoundary><Suspense fallback={<PageLoading />}><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetails />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/customize" element={<Customize />} />
          <Route path="/checkout" element={<ProtectedRoute message="Log in to complete your booking."><Checkout /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute message="Log in to view your trips, bookings and saved packages."><Dashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute message="Log in with an admin account to continue."><Admin /></ProtectedRoute>} />
          <Route path="/admin/:tab" element={<ProtectedRoute message="Log in with an admin account to continue."><Admin /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes></Suspense></ErrorBoundary>
      )}
      <Footer />
      <AuthModal />
      <GlobalModal />
      <CompareTray />
      <Toasts />
    </>
  );
}
