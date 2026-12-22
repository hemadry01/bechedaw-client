import { AdminWorkspace } from "@/features/dashboard/admin/components/AdminWorkspace";
import { ProfileDetailsCard } from "@/features/dashboard/shared/ProfileDetailsCard";

const AdminSettingsPage = () => {
  return (
    <AdminWorkspace>
      <div className="flex flex-col gap-5">
        <header>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
            Profile
          </h1>
          <p className="mt-1.5 text-sm text-subtle">
            View and manage the details connected to your admin account.
          </p>
        </header>

        <ProfileDetailsCard />
      </div>
    </AdminWorkspace>
  );
};

export default AdminSettingsPage;
