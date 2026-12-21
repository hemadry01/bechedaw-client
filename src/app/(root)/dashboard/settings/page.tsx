"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileDetailsCard } from "@/features/dashboard/shared/ProfileDetailsCard";

const ProfileSettingsPage = () => {
  return (
    <DashboardShell
      title="Profile Settings"
      description="View and manage the details connected to your Bechedaw account."
      icon="settings"
    >
      <ProfileDetailsCard />
    </DashboardShell>
  );
};

export default ProfileSettingsPage;
