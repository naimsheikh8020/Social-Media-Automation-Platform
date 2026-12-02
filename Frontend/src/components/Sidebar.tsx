import {
  CalendarDaysIcon,
  LayoutDashboardIcon,
  LogOut,
  UserIcon,
  Wand2Icon,
  CreditCardIcon
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useLogout } from "../features/auth/hooks";
import { useAuthStore } from "../stores/authStore";

const Sidebar = ({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) => {
  const user = useAuthStore((s) => s.user);
  const { mutate: logout, isPending } = useLogout();

  const location = useLocation();
  const navItems = [
    { name: "Dashboard", icon: LayoutDashboardIcon, path: "/dashboard" },
    { name: "Accounts", icon: UserIcon, path: "/accounts" },
    { name: "Scheduler", icon: CalendarDaysIcon, path: "/schedule" },
    { name: "AI Composer", icon: Wand2Icon, path: "/ai-composer" },
    { name: "Billing", icon: CreditCardIcon, path: "/billing" },
  ];

  return (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col h-full transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Logo */}
      <div className="p-6 pb-4">
        <div className="text-xl tracking-tight text-slate-800 flex items-center gap-3">
          <img src="/logo.svg" alt="Logo" className="h-8 w-8" />
          <span>Scheduler</span>
        </div>
      </div>

      {/* Nav Section Label */}
      <div className="px-6 py-2.5">
        <span className="text-xs text-slate-500 uppercase tracking-wider">
          Menu
        </span>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={index}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={() => setIsOpen(false)}
              className={`group flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${
                isActive
                  ? "bg-red-50 text-red-500"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <item.icon
                className={`size-4.5 shrink-0 ${
                  isActive ? "text-red-500" : "text-slate-500"
                }`}
              />
              {item.name}
              {isActive && (
                <span className="ml-auto w-[5px] h-5 rounded-full bg-red-500" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors">
          <div className="size-8 rounded-full bg-linear-to-br from-red-400 to-pink-400 flex items-center justify-center text-white text-sm font-medium shrink-0">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-slate-400 truncate">{user?.name}</div>
            <div className="text-xs text-slate-500 truncate">{user?.email}</div>
          </div>
        </div>

        <button
          onClick={() => logout()}
          disabled={isPending}
          className="mt-1 flex items-center gap-2 px-3 py-2 w-full rounded text-sm text-slate-500 hover:bg-red-50 hover:text-red-500 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <LogOut className="size-4" />
          {isPending ? "Signing out..." : "sign out"}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;