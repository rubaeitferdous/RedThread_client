import { authClient } from "@/lib/auth-client";

export async function syncUserProfile(): Promise<void> {
  const { data, error } = await authClient.getSession();
  if (error || !data?.user) throw new Error("Your session could not be read. Please sign in again.");

  const tokenResponse = await fetch("/api/token", { method: "POST", cache: "no-store" });
  if (!tokenResponse.ok) throw new Error("Could not create an API session.");
  const { token } = (await tokenResponse.json()) as { token: string };
  const user = data.user;

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      email: user.email,
      name: user.name,
      avatar: user.avatar || user.image || "",
      bloodGroup: user.bloodGroup,
      district: user.district,
      upazila: user.upazila,
    }),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? "Could not sync your profile with the API.");
  }
}
