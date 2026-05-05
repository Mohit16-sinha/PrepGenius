"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/actions/auth.action";
import { useSidebar } from "@/components/SidebarContext";

interface SidebarProps {
  user: {
    name: string;
    email: string;
    id: string;
    profileURL?: string;
  };
}

const Sidebar = ({ user }: SidebarProps) => {
  const router = useRouter();
  const { isOpen, toggleSidebar } = useSidebar();

  const handleLogout = async () => {
    await signOut();
    router.push("/sign-in");
  };

  return (
    <>
      {/* Sidebar Toggle Button - Always visible */}
      <button
        onClick={toggleSidebar}
        className="sidebar-toggle-btn"
        aria-label="Toggle sidebar"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-light-100"
        >
          <path
            d="M3 12H21M3 6H21M3 18H21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Sidebar */}
      <div className={`sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-header">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user.profileURL ? (
                <Image
                  src={user.profileURL}
                  alt="User avatar"
                  width={40}
                  height={40}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="sidebar-avatar-placeholder">
                  <Image
                    src="/user-avatar.png"
                    alt="Default avatar"
                    width={40}
                    height={40}
                    className="rounded-full object-cover"
                  />
                </div>
              )}
            </div>
            <div className="sidebar-user-info">
              <h4 className="sidebar-user-name">{user.name}</h4>
              <p className="sidebar-user-email">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="sidebar-content">
          {/* Future navigation items can go here */}
        </div>

        <div className="sidebar-footer">
          <button
            onClick={handleLogout}
            className="sidebar-logout-btn"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-light-100"
            >
              <path
                d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16 17L21 12L16 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21 12H9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;