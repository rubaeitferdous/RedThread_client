"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import districts from "@/lib/data/districts.json";
import upazilas from "@/lib/data/upazilas.json";
import { getApiToken } from "@/lib/api";
import type { DonationRequest } from "@/lib/donation-request";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

type Props = {
  mode?: "create" | "edit";
  request?: DonationRequest;
  requesterName?: string;
  requesterEmail?: string;
  requesterStatus?: "active" | "blocked";
};

export function DonationRequestForm({ mode = "create", request, requesterName = "", requesterEmail = "", requesterStatus = "active" }: Props) {
  const router = useRouter();
  const initialDistrict = districts.find((item) => item !== null && item.name === request?.recipientDistrict);
  const [districtId, setDistrictId] = useState(initialDistrict?.id || "");
  const [recipientName, setRecipientName] = useState(request?.recipientName || "");
  const [upazila, setUpazila] = useState(request?.recipientUpazila || "");
  const [hospitalName, setHospitalName] = useState(request?.hospitalName || "");
  const [fullAddress, setFullAddress] = useState(request?.fullAddress || "");
  const [bloodGroup, setBloodGroup] = useState(request?.bloodGroup || "");
  const [donationDate, setDonationDate] = useState(request?.donationDate || "");
  const [donationTime, setDonationTime] = useState(request?.donationTime || "");
  const [requestMessage, setRequestMessage] = useState(request?.requestMessage || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const district = districts.find((item) => item !== null && item.id === districtId);
  const matchingUpazilas = useMemo(
    () => upazilas.filter((item): item is NonNullable<typeof item> => item !== null && item.district_id === districtId),
    [districtId],
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (mode === "create" && requesterStatus === "blocked") return setMessage("Blocked accounts cannot create donation requests.");
    if (!district || !upazila || !bloodGroup) return setMessage("Choose a district, upazila, and blood group.");
    setBusy(true);
    try {
      const token = await getApiToken();
      const url = mode === "edit"
        ? `${process.env.NEXT_PUBLIC_API_URL}/donation-requests/${request!._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/donation-requests`;
      const response = await fetch(url, {
        method: mode === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          recipientDistrict: district.name,
          recipientUpazila: upazila,
          hospitalName: hospitalName.trim(),
          fullAddress: fullAddress.trim(),
          bloodGroup,
          donationDate,
          donationTime,
          requestMessage: requestMessage.trim(),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Could not save the donation request.");
      router.push("/dashboard/my-donation-requests");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save the donation request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="request-form" onSubmit={submit}>
      <div className="request-form-heading"><div><p className="eyebrow">{mode === "edit" ? "Update request" : "New blood request"}</p><h1>{mode === "edit" ? "Edit donation request" : "Create donation request"}</h1></div><span className="status-chip pending">Pending</span></div>
      {mode === "create" && requesterStatus === "blocked" && <p className="profile-message" role="alert">Your account is blocked. You cannot create donation requests.</p>}
      {mode === "create" && <div className="requester-fields">
        <label>Requester name<input disabled value={requesterName} /></label>
        <label>Requester email<input disabled value={requesterEmail} /></label>
      </div>}
      <div className="request-fields">
        <label>Recipient name<input required maxLength={100} value={recipientName} onChange={(event) => setRecipientName(event.target.value)} /></label>
        <label>Blood group<select required value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value)}><option value="">Select blood group</option>{bloodGroups.map((group) => <option key={group}>{group}</option>)}</select></label>
        <label>Recipient district<select required value={districtId} onChange={(event) => { setDistrictId(event.target.value); setUpazila(""); }}><option value="">Select district</option>{districts.filter((item) => item !== null).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label>Recipient upazila<select required disabled={!districtId} value={upazila} onChange={(event) => setUpazila(event.target.value)}><option value="">Select upazila</option>{matchingUpazilas.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label>
        <label>Hospital name<input required maxLength={150} value={hospitalName} onChange={(event) => setHospitalName(event.target.value)} /></label>
        <label>Full address<input required maxLength={300} value={fullAddress} onChange={(event) => setFullAddress(event.target.value)} /></label>
        <label>Donation date<input required type="date" value={donationDate} onChange={(event) => setDonationDate(event.target.value)} /></label>
        <label>Donation time<input required type="time" value={donationTime} onChange={(event) => setDonationTime(event.target.value)} /></label>
        <label className="request-message-field">Request message<textarea required maxLength={2000} rows={5} value={requestMessage} onChange={(event) => setRequestMessage(event.target.value)} /></label>
      </div>
      {message && <p className="profile-message" role="alert">{message}</p>}
      <div className="request-form-actions"><button className="button" disabled={busy || (mode === "create" && requesterStatus === "blocked")} type="submit">{busy ? "Saving…" : mode === "edit" ? "Update donation request" : "Request blood"}</button></div>
    </form>
  );
}
