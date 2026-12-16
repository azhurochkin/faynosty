import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import ErrorMessage from "../components/ErrorMessage";

export default function Auth({ mode }: { mode: "sign-in" | "sign-up" }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    if (mode === "sign-up") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL },
      });
      if (error) setError(error.message);
      else if (data.session) navigate("/");
      else setNotice("Check your email to confirm your account, then sign in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else navigate("/");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-2xl font-semibold">{mode === "sign-in" ? "Sign in" : "Create an account"}</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Password
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
          />
        </label>
        <ErrorMessage message={error} />
        {notice && <p className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded bg-rose-700 px-4 py-2 text-white hover:bg-rose-800 disabled:opacity-60"
        >
          {mode === "sign-in" ? "Sign in" : "Sign up"}
        </button>
      </form>
      <p className="mt-4 text-sm text-stone-600">
        {mode === "sign-in" ? (
          <>
            No account yet? <Link to="/sign-up" className="text-rose-700 underline">Sign up</Link>
          </>
        ) : (
          <>
            Already registered? <Link to="/sign-in" className="text-rose-700 underline">Sign in</Link>
          </>
        )}
      </p>
    </div>
  );
}
