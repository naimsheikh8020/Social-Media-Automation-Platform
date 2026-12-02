
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { MenuIcon, } from "lucide-react";

import Sidebar from "./Sidebar";
import { useMe } from "../features/auth/hooks";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/accounts": "Social Accounts",
  "/schedule": "Post Scheduler",
  "/ai-composer": "AI Composer",
  "/billing": "Billing",
};

const Layout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const location = useLocation();
  const title = pageTitles[location.pathname] || "Dashboard";

  const { data: user } = useMe();

  return (
    <div className="flex h-screen bg-slate-50">

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <Sidebar
        isOpen={isMobileMenuOpen}
        setIsOpen={setIsMobileMenuOpen}
      />

      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8">

          <div className="flex items-center gap-4">
            <button
              className="md:hidden text-slate-500"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <MenuIcon className="size-6" />
            </button>

            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                {title}
              </h1>

              <p className="text-sm text-slate-500 hidden sm:block">
                Manage and automate your social presence
              </p>
            </div>
          </div>

          {/* User Information */}
          <div>
            {user && (
              <span className="hidden sm:block text-xs font-semibold uppercase bg-red-50 text-red-600 px-3 py-1.5 rounded-full">
                {user.subscriptionPlan}
              </span>
            )}

          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 md:p-8 xl:p-12">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default Layout;
