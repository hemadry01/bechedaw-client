import type { ReactNode } from "react";

import { BuyerWorkspace } from "@/features/dashboard/buyer/components/BuyerWorkspace";

/**
 * Every page in the buyer workspace renders inside BuyerWorkspace,
 * so navigating between buyer sections never leaves the dashboard shell.
 */
const BuyerDashboardLayout = ({ children }: { children: ReactNode }) => {
  return <BuyerWorkspace>{children}</BuyerWorkspace>;
};

export default BuyerDashboardLayout;
