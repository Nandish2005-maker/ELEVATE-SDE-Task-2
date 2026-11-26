import { useState } from "react";
import { Navigate } from "react-router-dom";
import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";

export default function AdminLogin() {
  const { isAdmin, login } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in: skip the form.
  if (isAdmin) return <Navigate to="/admin/applications" replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setLoginError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.username.trim()) errs.username = "Enter your username";
    if (!form.password) errs.password = "Enter your password";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      await login(form.username, form.password); // on success the redirect above takes over
    } catch (err) {
      setLoginError(err.status === 401 ? "Incorrect username or password" : err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-semibold">Admin Login</h1>
      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-lg border border-line bg-white p-6">
        <FormInput label="Username" name="username" value={form.username} onChange={handleChange} error={errors.username} autoComplete="username" />
        <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} autoComplete="current-password" />

        {loginError && <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{loginError}</p>}

        <button type="submit" disabled={submitting} className="w-full rounded bg-brand py-2.5 font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {submitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </section>
  );
}
