import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || t("auth.loginFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-sm rounded-lg bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">{t("auth.loginTitle")}</h1>
      {error && <p className="mb-3 rounded bg-red-100 p-2 text-sm text-red-700">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="email" required autoComplete="username" placeholder={t("auth.email")} value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded border border-gray-300 px-3 py-2" />
        <input type="password" required autoComplete="current-password" placeholder={t("auth.password")}
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded border border-gray-300 px-3 py-2" />
        <button disabled={loading}
          className="w-full rounded bg-orange-600 py-2 text-white hover:bg-orange-700 disabled:opacity-50">
          {loading ? t("auth.loggingIn") : t("auth.loginTitle")}
        </button>
        <Link to="/forgot-password" className="block text-right text-sm text-orange-600">
          {t("auth.forgot")}
        </Link>
      </form>
      <p className="mt-4 text-sm text-gray-500">
        {t("auth.newHere")} <Link to="/register" className="text-orange-600">{t("auth.createAccount")}</Link>
      </p>
    </div>
  );
}