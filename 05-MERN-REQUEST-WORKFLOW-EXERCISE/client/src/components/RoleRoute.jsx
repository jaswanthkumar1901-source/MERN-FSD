import { Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import NotAllowedPage from "../pages/NotAllowedPage";
export default function RoleRoute({ role }) {
  return useAuth().user.role === role ? <Outlet /> : <NotAllowedPage />;
}
