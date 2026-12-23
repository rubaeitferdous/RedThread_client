import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ProfileEditor } from "@/components/profile-editor";

export default async function ProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Fdashboard/profile");

  return (
    <ProfileEditor
      fallback={{
        email: session.user.email,
        name: session.user.name,
        avatar: session.user.avatar || session.user.image || "",
        bloodGroup: session.user.bloodGroup as "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-",
        district: session.user.district ?? "",
        upazila: session.user.upazila ?? "",
        role: session.user.role as "donor" | "volunteer" | "admin",
        status: session.user.status as "active" | "blocked",
      }}
    />
  );
}
