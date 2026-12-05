"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { adminLogin } from "../_actions/content";
import { btn, inputCls } from "../_ui/ui";

export default function LoginForm() {
  const from = useSearchParams().get("from");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await adminLogin(email, password).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
      return;
    }
    const dest = from?.startsWith("/admin") && !from.startsWith("/admin/login") ? from : "/admin";
    // Full load so the new login cookie is used everywhere.
    window.location.assign(dest);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="ad-email" className="mb-1 block text-sm font-semibold">
          Email
        </label>
        <input
          id="ad-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="ad-password" className="mb-1 block text-sm font-semibold">
          Password
        </label>
        <input
          id="ad-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputCls}
        />
      </div>
      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={`${btn.primary} min-h-12 w-full text-base`}>
        {busy ? "Logging in…" : "Log In"}
      </button>
    </form>
  );
}
