import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  FolderTree,
  Package,
  ClipboardCheck,
  TrendingDown,
  Wallet,
  Archive,
  FileText,
  Users,
  History,
  BarChart3,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import type { Role } from "../types";

const allRoles: Role[] = [
  "ADMIN",
  "FINANCE_MANAGER",
  "ACCOUNTANT",
];

const menuItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
    roles: allRoles,
  },
  {
    name: "Asset Categories",
    path: "/categories",
    icon: FolderTree,
    roles: allRoles,
  },
  {
    name: "Asset Register",
    path: "/assets",
    icon: Package,
    roles: allRoles,
  },
  {
    name: "Approvals",
    path: "/approvals",
    icon: ClipboardCheck,
    roles: ["FINANCE_MANAGER"],
  },
  {
    name: "Depreciation",
    path: "/depreciation",
    icon: TrendingDown,
    roles: allRoles,
  },
  {
    name: "Asset Valuation",
    path: "/valuation",
    icon: Wallet,
    roles: allRoles,
  },
  {
    name: "Asset Disposal",
    path: "/disposal",
    icon: Archive,
    roles: ["ADMIN", "FINANCE_MANAGER"],
  },
  {
    name: "Reports",
    path: "/reports",
    icon: FileText,
    roles: allRoles,
  },
  {
    name: "User Management",
    path: "/users",
    icon: Users,
    roles: ["ADMIN"],
  },
  {
    name: "Audit Logs",
    path: "/audit-logs",
    icon: History,
    roles: ["ADMIN", "FINANCE_MANAGER"],
  },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="w-64 h-full bg-[#12233d] text-white flex flex-col">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <BarChart3 size={30} />
          <h1 className="text-2xl font-bold">FAMS</h1>
        </div>

        <p className="text-xs text-slate-400 mt-2">
          Financial Asset Management
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {menuItems
          .filter(
            (item) =>
              user && item.roles.includes(user.role)
          )
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-blue-700 text-white"
                    : "text-slate-300 hover:bg-white/10"
                }`
              }
            >
              <item.icon size={19} />
              {item.name}
            </NavLink>
          ))}
      </nav>

      <div className="p-5 text-xs text-slate-400 border-t border-white/10">
        ABC Private Limited
        <br />
        FAMS Version 1.0
      </div>
    </aside>
  );
}