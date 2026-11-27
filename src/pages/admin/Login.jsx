import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import Monogram from "../../components/layout/Monogram";
import { TextInput } from "../../components/admin/ui";
import { login } from "../../services/admin";
import { setToken } from "../../lib/auth";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await login(form.email.trim(), form.password);
      setToken(token);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.status === 401 ? "The email or password is not correct." : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-lg border border-line bg-surface p-6 sm:p-8">
        <Monogram size={40} />
        <h1 className="mt-5 text-2xl">Sign in</h1>
        <p className="mt-1 text-sm text-slate">Manage the website content.</p>
        <div className="mt-6 space-y-4">
          <TextInput
            label="Email"
            type="email"
            autoComplete="username"
            required
            value={form.email}
            onChange={(email) => setForm({ ...form, email })}
          />
          <TextInput
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(password) => setForm({ ...form, password })}
          />
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" className="mt-6 w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
