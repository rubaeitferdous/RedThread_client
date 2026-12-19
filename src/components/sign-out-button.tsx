"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return <button className="button button-quiet" onClick={async () => { await authClient.signOut(); router.replace("/login"); }}>Log out</button>;
}
