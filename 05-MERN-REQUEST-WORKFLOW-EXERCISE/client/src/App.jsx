import { Link, Routes, Route, Navigate } from "react-router";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import RoleRoute from "./components/RoleRoute";
import Loading from "./components/Loading";
import DashboardPage from "./pages/DashboardPage";
import RequestsPage from "./pages/RequestsPage";
import RequestNewPage from "./pages/RequestNewPage";
import RequestDetailPage from "./pages/RequestDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";
export default function App() {
  const { user } = useAuth();
  return (
    <>
      <header>
        <Link to="/" className="brand">
          <b>H</b>Harbor
        </Link>
        {user && (
          <nav>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/requests">Requests</Link>
          </nav>
        )}
      </header>
      <main>
        {user === undefined ? (
          <Loading>Checking session...</Loading>
        ) : (
          <Routes>
            <Route
              path="/"
              element={<Navigate replace to={user ? "/dashboard" : "/login"} />}
            />
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/requests" element={<RequestsPage />} />
              <Route element={<RoleRoute role="USER" />}>
                <Route path="/requests/new" element={<RequestNewPage />} />
              </Route>
              <Route path="/requests/:id" element={<RequestDetailPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </main>
    </>
  );
}
