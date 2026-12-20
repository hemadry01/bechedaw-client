import type { ReactNode } from "react";

import Banner from "@/components/Banner";

export default function CategoriesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Banner />
      {children}
    </>
  );
}
