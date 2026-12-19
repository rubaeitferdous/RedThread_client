"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) router.replace("/login?callbackURL=%2Fdashboard");
  }, [isPending, router, session]);

  if (isPending || !session) {
    return <main className="auth-loading" aria-live="polite"><span className="auth-spinner" />Loading your secure session…</main>;
  }

  return children;
}
