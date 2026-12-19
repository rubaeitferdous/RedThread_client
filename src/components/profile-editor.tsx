"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import districts from "@/lib/data/districts.json";
import upazilas from "@/lib/data/upazilas.json";
import { getApiToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

type Profile = {
  email: string;
  name: string;
  avatar: string;
  bloodGroup: (typeof bloodGroups)[number];
  district: string;
  upazila: string;
  role: "donor" | "volunteer" | "admin";
  status: "active" | "blocked";
};

export function ProfileEditor({ fallback }: { fallback: Omit<Profile, "role" | "status"> & Partial<Pick<Profile, "role" | "status">> }) {
  const [profile, setProfile] = useState<Profile>({
    ...fallback,
    role: fallback.role || "donor",
    status: fallback.status || "active",
  });
  const [baseline, setBaseline] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [districtId, setDistrictId] = useState("");

  useEffect(() => {
    const initialDistrict = districts.find((item) => item !== null && item.name === fallback.district);
    setDistrictId(initialDistrict?.id || "");
  }, [fallback.district]);

  useEffect(() => {
    async function loadProfile() {
      try {
        const token = await getApiToken();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${encodeURIComponent(fallback.email)}`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = (await response.json()) as Profile & { message?: string };
        if (!response.ok) throw new Error(payload.message || "Could not load your profile.");
        setProfile(payload);
        setBaseline(payload);
        const district = districts.find((item) => item !== null && item.name === payload.district);
        setDistrictId(district?.id || "");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load your profile.");
      } finally {
        setLoading(false);
      }
    }
    void loadProfile();
  }, [fallback.email]);

  const districtName = districts.find((item) => item !== null && item.id === districtId)?.name || "";
  const matchingUpazilas = useMemo(
    () => upazilas.filter((item): item is NonNullable<typeof item> => item !== null && item.district_id === districtId),
    [districtId],
  );

  async function uploadAvatar(file: File) {
    if (file.size > 10 * 1024 * 1024) throw new Error("Choose an image smaller than 10 MB.");
    const key = process.env.NEXT_PUBLIC_IMAGEBB_API_KEY;
    if (!key) throw new Error("Avatar upload is not configured.");
    const body = new FormData();
    body.append("image", file);
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, { method: "POST", body });
    if (!response.ok) throw new Error("Image upload failed.");
    const result = (await response.json()) as { data?: { display_url?: string } };
    if (!result.data?.display_url) throw new Error("The image host did not return an image URL.");
    setProfile((current) => ({ ...current, avatar: result.data!.display_url! }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!profile.name.trim()) return setMessage("Name is required.");
    if (!districtName || !profile.upazila) return setMessage("Choose a district and upazila.");
    setSaving(true);
    try {
      const token = await getApiToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${encodeURIComponent(profile.email)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: profile.name.trim(),
          avatar: profile.avatar,
          bloodGroup: profile.bloodGroup,
          district: districtName,
          upazila: profile.upazila,
        }),
      });
      const payload = (await response.json()) as Profile & { message?: string };
      if (!response.ok) throw new Error(payload.message || "Could not save your profile.");
      setProfile(payload);
      setBaseline(payload);
      const savedDistrict = districts.find((item) => item !== null && item.name === payload.district);
      setDistrictId(savedDistrict?.id || "");
      await authClient.updateUser({
        name: payload.name,
        image: payload.avatar,
        avatar: payload.avatar,
        bloodGroup: payload.bloodGroup,
        district: payload.district,
        upazila: payload.upazila,
      });
      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile-page">
      <div className="profile-page-heading">
        <div><p className="eyebrow">Account</p><h1>My profile</h1></div>
        {!editing && <button className="button button-small" type="button" disabled={loading} onClick={() => { setMessage(""); setEditing(true); }}>Edit profile</button>}
      </div>
      {loading ? (
        <div className="profile-loading">Loading your profile…</div>
      ) : (
        <form className="profile-form" onSubmit={save}>
          <div className="profile-avatar">
            {profile.avatar ? <img src={profile.avatar} alt={`${profile.name} profile`} /> : <span>{profile.name.charAt(0).toUpperCase()}</span>}
            {editing && (
              <label>
                Change photo
                <input type="file" accept="image/*" disabled={saving || uploading} onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    setUploading(true);
                    void uploadAvatar(file).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Image upload failed.")).finally(() => setUploading(false));
                  }
                }} />
              </label>
            )}
          </div>
          <div className="profile-fields">
            <label>Name<input required disabled={!editing || saving} value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} /></label>
            <label>Email<input disabled value={profile.email} /></label>
            <label>Blood group
              <select disabled={!editing || saving} value={profile.bloodGroup} onChange={(event) => setProfile((current) => ({ ...current, bloodGroup: event.target.value as (typeof bloodGroups)[number] }))}>
                {bloodGroups.map((group) => <option key={group}>{group}</option>)}
              </select>
            </label>
            <label>District
              <select disabled={!editing || saving} value={districtId} onChange={(event) => {
                setDistrictId(event.target.value);
                setProfile((current) => ({ ...current, upazila: "" }));
              }}>
                <option value="">Select district</option>
                {districts.filter((item) => item !== null).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>Upazila
              <select disabled={!editing || saving || !districtId} value={profile.upazila} onChange={(event) => setProfile((current) => ({ ...current, upazila: event.target.value }))}>
                <option value="">Select upazila</option>
                {matchingUpazilas.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
              </select>
            </label>
            <label>Role<input disabled value={profile.role} /></label>
            <label>Status<input disabled value={profile.status} /></label>
          </div>
          {message && <p className="profile-message" role="status">{message}</p>}
          {editing && (
            <div className="profile-actions">
              <button className="button button-quiet" type="button" disabled={saving || uploading} onClick={() => {
                if (baseline) {
                  setProfile(baseline);
                  const baselineDistrict = districts.find((item) => item !== null && item.name === baseline.district);
                  setDistrictId(baselineDistrict?.id || "");
                }
                setEditing(false);
                setMessage("");
              }}>Cancel</button>
              <button className="button" type="submit" disabled={saving || uploading}>{saving ? "Saving…" : "Save profile"}</button>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
