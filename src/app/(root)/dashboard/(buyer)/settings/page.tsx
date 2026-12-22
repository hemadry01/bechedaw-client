import { ProfileDetailsCard } from "@/features/dashboard/shared/ProfileDetailsCard";

const ProfileSettingsPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
          Profile
        </h1>
        <p className="mt-1.5 text-sm text-subtle">
          View and manage the details connected to your buyer account.
        </p>
      </header>

      <ProfileDetailsCard />
    </div>
  );
};

export default ProfileSettingsPage;
