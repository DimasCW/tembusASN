import { listAdminReferralOverview } from "@/lib/referral/referral-store";
import { AdminReferralsManager } from "@/components/admin/referrals-manager";

export const dynamic = "force-dynamic";

export default async function AdminReferralsPage() {
  const overview = await listAdminReferralOverview();

  return (
    <AdminReferralsManager
      initialWithdrawals={overview.withdrawals}
      totalPendingPayout={overview.totalPendingPayout}
      totalPaidPayout={overview.totalPaidPayout}
      totalCreditedCommissions={overview.totalCreditedCommissions}
      totalConvertedReferrals={overview.totalConvertedReferrals}
    />
  );
}
