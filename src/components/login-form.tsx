"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { syncUserProfile } from "@/lib/sync-user-profile";
import { GoogleAuthButton } from "@/components/google-auth-button";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedCallback = searchParams.get("callbackURL");
  const callbackURL = requestedCallback && requestedCallback.startsWith("/") && !requestedCallback.startsWith("//")
    ? requestedCallback
    : "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) throw new Error(result.error.message || "Email or password is incorrect.");
      // Authentication should not fail just because the separate API is slow
      // or temporarily unavailable. Registration/profile completion already
      // syncs the full profile; refresh it in the background on sign-in.
      void syncUserProfile().catch((error: unknown) => {
        console.error("Post-login profile sync failed", error);
      });
      router.replace(callbackURL);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <GoogleAuthButton label="Sign in with Google" next={callbackURL} />
      <label>Email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label>Password<input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="button auth-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}<span>↗</span></button>
      <p className="auth-switch">New to the community? <Link href="/register">Create an account</Link></p>
    </form>
  );
}
