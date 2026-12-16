import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { login, register } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import { validateAuth, failure } from "../utils/validators";
export default function LoginPage({ signup = false }) {
  const { setUser, notice, setNotice } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  async function send(event) {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const issues = validateAuth(body, signup);
    setErrors(issues);
    setNotice(null);
    if (Object.keys(issues).length) return;
    if (signup) body.age = Number(body.age);
    body.email = body.email.trim();
    setBusy(true);
    try {
      const { data } = await (signup ? register : login)(body);
      if (!signup) setUser(data.data);
      setNotice({
        message: data.message,
        note: signup ? "Registration successful. Please log in." : "",
      });
      navigate(signup ? "/login" : "/dashboard", { replace: true });
    } catch (e) {
      setNotice(failure(e));
    } finally {
      setBusy(false);
    }
  }
  const fields = [
    ["name", "Full name", "text"],
    ["age", "Age", "number"],
    ["email", "Email", "email"],
    ["password", "Password", "password"],
  ];
  return (
    <section className="auth">
      <aside>
        <small>HARBOR / PERSONAL FINANCE</small>
        <h1>Loan requests</h1>
        <p>Save a draft, submit your application and follow its progress.</p>
        <svg viewBox="0 0 320 155" aria-hidden="true">
          <path fill="#f6ca78" d="M65 119a95 95 0 0 1 190 0Z" />
          <path fill="#8fcab8" d="M0 68Q100 148 212 84T350 80V155H0Z" />
          <path fill="#439b90" d="M0 126Q90 62 198 114T350 92V155H0Z" />
        </svg>
      </aside>
      <form onSubmit={send} noValidate>
        <h2>{signup ? "Create account" : "Sign in"}</h2>
        <Message value={notice} />
        {fields.slice(signup ? 0 : 2).map(([name, label, type]) => (
          <label key={name}>
            {label}
            <input
              type={type}
              name={name}
              autoComplete={
                name === "password"
                  ? signup
                    ? "new-password"
                    : "current-password"
                  : name
              }
            />
            <em>{errors[name]}</em>
          </label>
        ))}
        <button disabled={busy}>
          {busy ? "Please wait…" : signup ? "Register" : "Sign in"}
        </button>
        <Link
          onClick={() => setNotice(null)}
          to={signup ? "/login" : "/register"}
        >
          {signup ? "Back to sign in" : "Create account"}
        </Link>
      </form>
    </section>
  );
}
