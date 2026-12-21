import type { ReactNode } from "react";

import { SellerWorkspace } from "@/features/dashboard/seller/components/SellerWorkspace";

/**
 * Every page under /dashboard/seller renders inside the seller workspace,
 * so navigating between seller sections never leaves the dashboard shell.
 */
const SellerDashboardLayout = ({ children }: { children: ReactNode }) => {
  return <SellerWorkspace>{children}</SellerWorkspace>;
};

export default SellerDashboardLayout;
