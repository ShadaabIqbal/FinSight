import { NavLink } from "react-router-dom";
import { LayoutDashboard, PiggyBank, ReceiptText, Wallet, Bot } from "lucide-react";

const navigationItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ReceiptText },
  { to: "/budgets", label: "Budgets", icon: PiggyBank },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
];

function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Wallet size={22} />
        </span>
        <span className="brand-name">FinSight</span>
      </div>

      <nav className="sidebar-nav">
        {navigationItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
          >
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <p className="sidebar-note">
        Personal finance workspace
      </p>
    </aside>
  );
}

export default Sidebar;
