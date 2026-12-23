"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type GoogleAuthButtonProps = {
  label?: string;
  callbackURL?: string;
  /** Where to go after Google sign-in/up when the profile is complete (only used with callbackURL). */
  next?: string;
};

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function GoogleAuthButton({ label = "Continue with Google", callbackURL = "/complete-profile", next = "/" }: GoogleAuthButtonProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const target = next && next.startsWith("/") && !next.startsWith("//")
    ? `${callbackURL}?next=${encodeURIComponent(next)}`
    : callbackURL;

  async function handleClick() {
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.signIn.social({ provider: "google", callbackURL: target });
      if (result?.error) throw new Error(result.error.message || "Could not start Google sign-in.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not start Google sign-in. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="auth-oauth">
      <button type="button" className="google-button" onClick={handleClick} disabled={busy} aria-busy={busy}>
        {busy ? <span className="google-spinner" aria-hidden="true" /> : <GoogleIcon />}
        <span>{busy ? "Redirecting to Google…" : label}</span>
      </button>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <div className="auth-divider"><span>or continue with email</span></div>
    </div>
  );
}
