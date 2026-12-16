import { Link } from "react-router";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { profile, logout } from "../api/authApi";
import { failure } from "../utils/validators";
import Message from "../components/Message";
export default function DashboardPage() {
  const { user, setUser, notice, setNotice } = useAuth();
  const [busy, setBusy] = useState("");
  async function run(exit) {
    setBusy(exit ? "logout" : "reload");
    try {
      const { data } = await (exit ? logout() : profile());
      if (!exit) setUser(data.data);
      setNotice({ message: data.message });
    } catch (e) {
      if (exit || e.response?.status !== 401) setNotice(failure(e));
    } finally {
      if (exit) setUser(null);
      setBusy("");
    }
  }
  return (
    <>
      <h1>{user.role === "ADMIN" ? "Admin" : "Customer"} Dashboard</h1>
      <Message value={notice} />
      <section>
        <h2>{user.name}</h2>
        <dl>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Age</dt>
            <dd>{user.age}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{user.role}</dd>
          </div>
        </dl>
        <div className="row">
          <Link className="button" to="/requests">
            Requests
          </Link>
          <button
            disabled={!!busy}
            className="light"
            onClick={() => run(false)}
          >
            Reload profile
          </button>
          <button disabled={!!busy} className="light" onClick={() => run(true)}>
            Logout
          </button>
        </div>
      </section>
    </>
  );
}
