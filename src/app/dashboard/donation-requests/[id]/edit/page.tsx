import { DonationRequestEditor } from "@/components/donation-request-editor";

export default async function EditDonationRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DonationRequestEditor id={id} />;
}
