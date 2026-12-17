import React, { Suspense } from "react";
import Navbar, { NavbarSkeleton } from "@/components/shared/Navbar";

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Suspense fallback={<NavbarSkeleton />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
    </div>
  );
};

export default RootLayout;
