import React from "react";
import Navbar from "@/components/shared/Navbar";

const RootLaout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
     <Navbar/>
      {children}
      
    </div>
  );
};

export default RootLaout;
