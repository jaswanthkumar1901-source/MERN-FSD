import { Outlet, Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
export default function PublicOnlyRoute() {
  return useAuth().user ? <Navigate replace to="/dashboard" /> : <Outlet />;
}
