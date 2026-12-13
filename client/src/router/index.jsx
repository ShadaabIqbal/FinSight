import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import TransactionsPage from "../pages/TransactionsPage.jsx";
import BudgetsPage from "../pages/BudgetsPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";
import AssistantPage from "../pages/AssistantPage.jsx";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "transactions",
        element: <TransactionsPage />,
      },
      {
        path: "budgets",
        element: <BudgetsPage />,
      },
      {
        path: "assistant",
        element: <AssistantPage />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);

export default router;
