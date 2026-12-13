import { useLocation } from "react-router-dom";

const pageTitles = {
  "/": "Dashboard",
  "/transactions": "Transactions",
  "/budgets": "Budgets",
  "/assistant": "AI Assistant",
};

function Topbar() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] ?? "FinSight";

  return (
    <header className="topbar">
      <div>
        <p className="topbar-eyebrow">FinSight</p>
        <h1>{title}</h1>
      </div>
      <p className="topbar-status">Application shell</p>
    </header>
  );
}

export default Topbar;
