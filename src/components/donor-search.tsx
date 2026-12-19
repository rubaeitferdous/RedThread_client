"use client";

import { useMemo, useState, type FormEvent } from "react";
import districts from "@/lib/data/districts.json";
import upazilas from "@/lib/data/upazilas.json";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

type Donor = {
  name: string;
  email: string;
  avatar: string;
  bloodGroup: (typeof bloodGroups)[number];
  district: string;
  upazila: string;
};

export function DonorSearch() {
  const [districtId, setDistrictId] = useState("");
  const [upazila, setUpazila] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [donors, setDonors] = useState<Donor[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const district = districts.find((item) => item !== null && item.id === districtId);
  const matchingUpazilas = useMemo(
    () => upazilas.filter((item): item is NonNullable<typeof item> => item !== null && item.district_id === districtId),
    [districtId],
  );

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setSearched(true);
    setMessage("");
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district.name);
      if (upazila) params.set("upazila", upazila);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/donors/search?${params.toString()}`, { cache: "no-store" });
      const payload = (await response.json()) as Donor[] & { message?: string };
      if (!response.ok) throw new Error(payload.message || "Could not search donors.");
      setDonors(payload);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not search donors.");
    } finally {
      setLoading(false);
    }
  }

  function downloadPdf() {
    window.print();
  }

  return (
    <section className="donor-search-page">
      <div className="public-request-heading donor-search-heading">
        <div><p className="eyebrow">Find a donor</p><h1>Search by <em>location.</em></h1></div>
        {searched && donors.length > 0 && <button className="button button-small no-print" type="button" onClick={downloadPdf}>Download PDF</button>}
      </div>
      <form className="donor-search-form no-print" onSubmit={search}>
        <label>Blood group<select value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value)}><option value="">Any group</option>{bloodGroups.map((group) => <option key={group}>{group}</option>)}</select></label>
        <label>District<select value={districtId} onChange={(event) => { setDistrictId(event.target.value); setUpazila(""); }}><option value="">Select district</option>{districts.filter((item) => item !== null).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label>Upazila<select disabled={!districtId} value={upazila} onChange={(event) => setUpazila(event.target.value)}><option value="">Select upazila</option>{matchingUpazilas.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label>
        <button className="button" type="submit" disabled={loading}>{loading ? "Searching…" : "Search donors"}</button>
      </form>
      {message && <p className="profile-message" role="alert">{message}</p>}
      {searched && (
        <div className="donor-results">
          <div className="donor-results-heading"><h2>Active donors</h2><span>{donors.length} result{donors.length === 1 ? "" : "s"}</span></div>
          {!loading && donors.length === 0 ? <div className="public-request-state">No active donors match this search.</div> : (
            <div className="public-request-grid">
              {donors.map((donor) => (
                <article className="donor-card" key={donor.email}>
                  {donor.avatar ? <img src={donor.avatar} alt="" /> : <span>{donor.name.charAt(0).toUpperCase()}</span>}
                  <div><h3>{donor.name}</h3><p>{donor.district}, {donor.upazila}</p></div>
                  <b className="blood-badge">{donor.bloodGroup}</b>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
