import { LogOut, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function Header({
  onMenuClick,
}: {
  onMenuClick: () => void;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
      toast.success("Logged out successfully");
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <header className="h-18 bg-white border-b border-slate-200 flex items-center justify-between px-5">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden"
          aria-label="Open navigation"
        >
          <Menu />
        </button>

        <h2 className="font-semibold text-slate-800">
          ABC Private Limited
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:block text-right">
          <p className="text-sm font-semibold">
            {user?.name}
          </p>

          <p className="text-xs text-slate-500">
            {user?.role.replaceAll("_", " ")}
          </p>
        </div>

        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
          {user?.name.charAt(0).toUpperCase()}
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          className="text-slate-500 hover:text-red-600"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}