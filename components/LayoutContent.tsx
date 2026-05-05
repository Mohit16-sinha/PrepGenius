"use client";

// LayoutContent component for managing main content area with sidebar state
import { ReactNode } from "react";
import { useSidebar } from "@/components/SidebarContext";

interface LayoutContentProps {
  children: ReactNode;
}

const LayoutContent = ({ children }: LayoutContentProps) => {
  const { isOpen } = useSidebar();

  return (
    <div className={`main-content ${!isOpen ? 'main-content-closed' : ''}`}>
      {children}
    </div>
  );
};

export default LayoutContent;