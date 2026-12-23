import { Suspense } from "react";
import { SiteBrand } from "@/components/site-brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return <main className="auth-page"><div className="auth-panel"><div className="auth-top-row"><SiteBrand /><ThemeToggle /></div><p className="eyebrow">Welcome back</p><h1>Sign in to Red Thread</h1><p className="muted">Pick up where you left off and keep the thread moving.</p><Suspense fallback={<div className="auth-loading">Loading sign-in…</div>}><LoginForm /></Suspense></div></main>;
}
