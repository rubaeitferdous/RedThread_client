"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { SiteBrand } from "@/components/site-brand";
import { ThemeToggle } from "@/components/theme-toggle";

type DashboardUser = {
  name: string;
  email: string;
  avatar: string;
  role: "donor" | "volunteer" | "admin";
};

export function DashboardShell({ user, children }: { user: DashboardUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/dashboard", label: "Dashboard", show: true },
    { href: "/dashboard/profile", label: "Profile", show: true },
    { href: "/funding", label: "Funding", show: true },
    { href: "/dashboard/my-donation-requests", label: "My requests", show: user.role === "donor" || user.role === "admin" },
    { href: "/dashboard/create-donation-request", label: "Create request", show: user.role === "donor" || user.role === "admin" },
    { href: "/dashboard/all-users", label: "All users", show: user.role === "admin" },
    { href: "/dashboard/all-blood-donation-request", label: "All requests", show: user.role === "admin" || user.role === "volunteer" },
  ].filter((link) => link.show);

  return (
    <main className="dashboard-shell">
      <button className="dashboard-menu-button" type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
        <span className="sr-only">Toggle dashboard menu</span>
      </button>
      {menuOpen && <button className="dashboard-backdrop" type="button" aria-label="Close dashboard menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`dashboard-sidebar${menuOpen ? " is-open" : ""}`}>
        <SiteBrand className="brand dashboard-brand" />
        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          {links.map((link) => (
            <Link key={link.href} className={pathname === link.href ? "active" : ""} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="dashboard-user">
          {user.avatar ? <img src={user.avatar} alt="" /> : <span>{user.name.charAt(0).toUpperCase()}</span>}
          <div><b>{user.name}</b><small>{user.role}</small></div>
        </div>
      </aside>
      <section className="dashboard-content">
        <header className="dashboard-top">
          <span>{user.email}</span>
          <div className="dashboard-top-actions"><ThemeToggle /><SignOutButton /></div>
        </header>
        <div className="dashboard-page">{children}</div>
      </section>
    </main>
  );
}
