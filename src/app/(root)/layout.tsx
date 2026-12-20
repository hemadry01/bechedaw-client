import React, { Suspense } from "react";
import Navbar, { NavbarSkeleton } from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<NavbarSkeleton />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export default RootLayout;
