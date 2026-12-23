import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { CompleteProfileForm } from "@/components/complete-profile-form";
import { SiteBrand } from "@/components/site-brand";
import { ThemeToggle } from "@/components/theme-toggle";

function safeNext(value: string | string[] | undefined): string {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && candidate.startsWith("/") && !candidate.startsWith("//") ? candidate : "/dashboard";
}

export default async function CompleteProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const next = safeNext((await searchParams).next);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/login?callbackURL=${encodeURIComponent(`/complete-profile?next=${encodeURIComponent(next)}`)}`);

  const { user } = session;
  if (user.bloodGroup && user.district && user.upazila) redirect(next);

  return (
    <main className="auth-page">
      <div className="auth-panel auth-panel-wide">
        <div className="auth-top-row"><SiteBrand /><ThemeToggle /></div>
        <p className="eyebrow">One last step</p>
        <h1>Complete your donor profile</h1>
        <p className="muted">Your Google account is ready, {user.name || user.email}. Answer a few quick questions so people nearby can find the right donor.</p>
        <CompleteProfileForm email={user.email} defaultName={user.name ?? ""} defaultAvatar={user.avatar || user.image || ""} next={next} />
      </div>
    </main>
  );
}
