import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Upload, Target, FileText, Briefcase, ShieldCheck, LogOut } from "lucide-react";

const navItems = [
  { path: "/",             label: "Dashboard",    icon: LayoutDashboard },
  { path: "/upload",       label: "Upload",       icon: Upload },
  { path: "/match",        label: "Match",        icon: Target },
  { path: "/cover-letter", label: "Cover Letter", icon: FileText },
  { path: "/tracker",      label: "Job Tracker",  icon: Briefcase },
];

// Read role fresh from token on every call
function getRoleFromToken() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return "user";
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.role || "user";
  } catch {
    return "user";
  }
}

function Sidebar() {
  const location = useLocation();
  const navigate  = useNavigate();
  const role      = getRoleFromToken();   // called on every render
  const isAdmin   = role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <aside className="w-64 bg-white shadow-md flex flex-col">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="text-lg font-bold text-blue-600 tracking-tight">AI Job Assistant</h1>
        {isAdmin && (
          <span className="inline-block mt-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
            Admin
          </span>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors " +
                (active
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900")
              }
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            to="/admin"
            className={
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors " +
              (location.pathname === "/admin"
                ? "bg-purple-50 text-purple-600"
                : "text-purple-500 hover:bg-purple-50 hover:text-purple-700")
            }
          >
            <ShieldCheck size={18} />
            Admin Panel
          </Link>
        )}
      </nav>

      <div className="px-4 py-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
