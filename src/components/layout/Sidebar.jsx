import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const links = [
  { to: "/", label: "Documents", icon: "📄" },
  { to: "/chat", label: "Chat", icon: "💬" },
  { to: "/flagged-questions", label: "Flagged Questions", icon: "🚩" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  return (
    <aside className="w-60 bg-gray-900 text-white flex flex-col h-screen fixed left-0 top-0">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-lg font-bold">AI Platform</h1>
        <p className="text-xs text-gray-400 mt-1">{user?.username}</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              }`
            }
          >
            <span>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full text-sm text-gray-400 hover:text-white py-2 text-left"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
