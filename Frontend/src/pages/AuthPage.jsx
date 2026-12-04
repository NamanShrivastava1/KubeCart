import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { login, register } from "../features/authSlice";
export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "buyer",
  });
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((s) => s.auth);
  const nav = useNavigate();
  const loc = useLocation();
  if (user) return <Navigate to={loc.state?.from || "/"} replace />;
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const action =
      mode === "login"
        ? login({ email: form.email, password: form.password })
        : register(form);
    const result = await dispatch(action);
    if (login.fulfilled.match(result) || register.fulfilled.match(result)) {
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", {
          detail: mode === "login" ? "Welcome back." : "Your account is ready.",
        }),
      );
      nav(loc.state?.from || "/", { replace: true });
    }
  };
  return (
    <main className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-top">
          <Link to="/" className="brand">
            <span className="brand-mark">k.</span>
            <span>
              kubecart<span className="brand-dot">.</span>
            </span>
          </Link>
          <span>THE EVERYDAY EDIT</span>
        </div>
        <div className="auth-visual-center">
          <div className="auth-big-mark">
            k<span>.</span>
          </div>
          <p>
            Make room for
            <br />
            <em>good things.</em>
          </p>
          <span>THOUGHTFULLY PICKED · MADE FOR EVERY DAY</span>
        </div>
        <div className="auth-visual-bottom">
          <span>01 / KEEP IT SIMPLE</span>
          <span>✳</span>
          <span>02 / MAKE IT MATTER</span>
        </div>
      </div>
      <div className="auth-form-side">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> Back to the shop
        </Link>
        <div className="auth-form-wrap">
          <div className="auth-form-kicker">
            <LockKeyhole size={16} /> YOUR LITTLE CORNER
          </div>
          <h1>{mode === "login" ? "Good to see you." : "Let’s get you in."}</h1>
          <p className="auth-subtitle">
            {mode === "login"
              ? "Sign in to pick up where you left off."
              : "Create an account and find your everyday favourites."}
          </p>
          <div className="auth-switch">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => setMode("login")}
            >
              Sign in
            </button>
            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => setMode("register")}
            >
              Create account
            </button>
          </div>
          <form onSubmit={submit} className="form-stack">
            {mode === "register" && (
              <label>
                Your name
                <input
                  name="name"
                  value={form.name}
                  onChange={change}
                  placeholder="What should we call you?"
                  required
                  minLength={2}
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={change}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  type={show ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={change}
                  placeholder="At least 6 characters"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label="Toggle password visibility"
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            {mode === "register" && (
              <label>
                I'm here as
                <select name="role" value={form.role} onChange={change}>
                  <option value="buyer">A shopper</option>
                  <option value="seller">A seller</option>
                </select>
              </label>
            )}
            {error && <div className="form-error">{error}</div>}
            <button
              disabled={loading}
              className="button button-dark auth-submit"
            >
              {loading
                ? "One moment…"
                : mode === "login"
                  ? "Sign in to KubeCart"
                  : "Create my account"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>
          <p className="auth-legal">
            By continuing, you agree to keep things kind and checkout securely.
          </p>
        </div>
        <div className="auth-bottom-note">
          A BETTER EVERYDAY STARTS SMALL <span>✳</span>
        </div>
      </div>
    </main>
  );
}
