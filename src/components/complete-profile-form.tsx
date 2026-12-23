"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import districts from "@/lib/data/districts.json";
import upazilas from "@/lib/data/upazilas.json";
import { authClient } from "@/lib/auth-client";
import { syncUserProfile } from "@/lib/sync-user-profile";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

type CompleteProfileFormProps = {
  email: string;
  defaultName: string;
  defaultAvatar: string;
  next?: string;
};

export function CompleteProfileForm({ email, defaultName, defaultAvatar, next = "/dashboard" }: CompleteProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(defaultName);
  const [avatar, setAvatar] = useState(defaultAvatar);
  const [bloodGroup, setBloodGroup] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazila, setUpazila] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const district = districts.find((item) => item && item.id === districtId);
  const matchingUpazilas = useMemo(
    () => upazilas.filter((item): item is NonNullable<typeof item> => item !== null && item.district_id === districtId),
    [districtId],
  );

  async function uploadAvatar(file: File) {
    if (file.size > 10 * 1024 * 1024) throw new Error("Choose an image smaller than 10 MB.");
    const key = process.env.NEXT_PUBLIC_IMAGEBB_API_KEY;
    if (!key) throw new Error("Avatar upload is not configured yet.");
    const body = new FormData();
    body.append("image", file);
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, { method: "POST", body });
    if (!response.ok) throw new Error("Image upload failed. Please try another image.");
    const result = (await response.json()) as { data?: { display_url?: string } };
    if (!result.data?.display_url) throw new Error("The image host did not return a usable image URL.");
    setAvatar(result.data.display_url);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (uploading) return setMessage("Wait for your profile photo to finish uploading.");
    if (!name.trim()) return setMessage("Enter your full name.");
    if (!district || !upazila || !bloodGroups.includes(bloodGroup as (typeof bloodGroups)[number])) {
      return setMessage("Choose a blood group, district, and upazila.");
    }

    setBusy(true);
    try {
      const result = await authClient.updateUser({
        name: name.trim(),
        image: avatar || undefined,
        avatar,
        bloodGroup,
        district: district.name,
        upazila,
      });
      if (result.error) throw new Error(result.error.message || "Could not save your profile.");
      await syncUserProfile();
      router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <label>Full name<input required autoComplete="name" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label>Email<input readOnly type="email" value={email} aria-readonly="true" /></label>
      <label>Blood group<select required value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value)}><option value="">Select blood group</option>{bloodGroups.map((group) => <option key={group}>{group}</option>)}</select></label>
      <label>Profile photo
        <input type="file" accept="image/*" disabled={busy || uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) { setUploading(true); void uploadAvatar(file).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Image upload failed.")).finally(() => setUploading(false)); } }} />
        {uploading ? <span className="upload-note">Uploading photo…</span> : avatar && <span className="upload-note">Using your Google photo — upload to change it ✓</span>}
      </label>
      <label>District<select required value={districtId} onChange={(event) => { setDistrictId(event.target.value); setUpazila(""); }}><option value="">Select district</option>{districts.filter((item) => item !== null).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Upazila<select required disabled={!districtId} value={upazila} onChange={(event) => setUpazila(event.target.value)}><option value="">Select upazila</option>{matchingUpazilas.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="button auth-submit" disabled={busy || uploading}>{busy ? "Creating your account…" : "Complete registration"}<span>↗</span></button>
    </form>
  );
}
