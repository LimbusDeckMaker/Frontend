import React from "react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
  isMobile?: boolean;
}

const Layout = ({ children, isMobile = false }: LayoutProps) => {
  return (
    <div
      className={cn(
        "w-full max-w-7xl py-4 mx-auto font-pretendard-regular",
        isMobile ? "px-3" : "px-3 md:px-16"
      )}
    >
      {children}
    </div>
  );
};

export default Layout;
