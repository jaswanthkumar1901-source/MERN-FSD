import { Outlet, Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
export default function ProtectedRoute() {
  return useAuth().user ? <Outlet /> : <Navigate replace to="/login" />;
}
