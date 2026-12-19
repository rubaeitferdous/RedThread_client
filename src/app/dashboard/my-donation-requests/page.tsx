import { DonationRequestTable } from "@/components/donation-request-table";

export default function MyDonationRequestsPage() {
  return <DonationRequestTable endpoint="/donation-requests/my" paginated title="My donation requests" />;
}
