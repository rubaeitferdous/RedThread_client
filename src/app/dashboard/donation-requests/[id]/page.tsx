import { DonationRequestDetail } from "@/components/donation-request-detail";

export default async function DonationRequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DonationRequestDetail id={id} />;
}
