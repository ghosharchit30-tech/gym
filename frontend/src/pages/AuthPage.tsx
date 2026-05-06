import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const AuthPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { login, register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const registerMode = location.pathname === "/register" || query.get("mode") === "register";
    setIsRegister(registerMode);
    setError("");
  }, [location.pathname, location.search]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
      notify("Authentication successful");
      const stored = localStorage.getItem("user");
      const user = stored ? (JSON.parse(stored) as { role?: string }) : null;
      navigate(user?.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : "Authentication failed.";
      setError(message || "Authentication failed.");
      notify(message || "Authentication failed.", "error");
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded bg-white p-6 shadow dark:bg-slate-900">
      <h2 className="mb-4 text-xl font-semibold">{isRegister ? "Create Account" : "Login"}</h2>
      <form onSubmit={submit} className="space-y-3">
        {isRegister && (
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-800" placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        )}
        <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-800" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-800" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button className="w-full rounded bg-blue-600 py-2 text-white">{isRegister ? "Register" : "Login"}</button>
      </form>
      <button
        onClick={() => navigate(isRegister ? "/auth" : "/register")}
        className="mt-3 text-sm text-blue-600"
      >
        {isRegister ? "Already have an account?" : "Need an account?"}
      </button>
    </div>
  );
};

export default AuthPage;
