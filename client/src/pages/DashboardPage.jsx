
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";

import DashboardCharts from "../components/dashboard/DashboardCharts.jsx";
import DashboardSummaryCards from "../components/dashboard/DashboardSummaryCards.jsx";
import DashboardBudgetSection from "../components/dashboard/DashboardBudgetSection.jsx";
import RecentTransactions from "../components/dashboard/RecentTransactions.jsx";

import { fetchAllTransactions } from "../services/transactionService.js";
import { fetchBudgets } from "../services/budgetService.js";

import {
  calculateDashboardTotals,
  getFiveMostRecentTransactions,
  getSpendingByCategory,
} from "../utils/dashboardData.js";

import { getCurrentMonthValue } from "../utils/budgetForm.js";
import DashboardInsightsSection from "../components/dashboard/DashboardInsightsSection.jsx";
import { generateMonthlyInsights } from "../utils/dashboardInsights.js";

const EMPTY_TOTALS = {
  totalIncomePaise: 0,
  totalExpensesPaise: 0,
  balancePaise: 0,
};

function DashboardPage() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Independent budget state
  const [budgets, setBudgets] = useState([]);
  const [selectedBudgetMonth, setSelectedBudgetMonth] = useState(
    () => getCurrentMonthValue()
  );
  const [isBudgetLoading, setIsBudgetLoading] = useState(true);
  const [budgetErrorMessage, setBudgetErrorMessage] = useState("");
  const [budgetRetryCount, setBudgetRetryCount] = useState(0);

  const budgetRequestIdRef = useRef(0);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const fetchedTransactions = await fetchAllTransactions();
      setTransactions(fetchedTransactions);
    } catch (error) {
      console.error("Failed to load dashboard transactions:", error);
      setTransactions([]);
      setErrorMessage(
        "We could not load your transactions. Please check that the backend is running and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Existing transaction loading behaviour
  useEffect(() => {
    let isMounted = true;

    async function loadOnMount() {
      try {
        const fetchedTransactions = await fetchAllTransactions();

        if (isMounted) {
          setTransactions(fetchedTransactions);
        }
      } catch (error) {
        if (isMounted) {
          console.error("Failed to load dashboard transactions:", error);
          setTransactions([]);
          setErrorMessage(
            "We could not load your transactions. Please check that the backend is running and try again."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOnMount();

    return () => {
      isMounted = false;
    };
  }, []);

  // Independent budget fetching with stale-response protection
  useEffect(() => {
    const requestId = ++budgetRequestIdRef.current;

    async function loadDashboardBudgets() {
      setIsBudgetLoading(true);
      setBudgetErrorMessage("");

      try {
        const response = await fetchBudgets(selectedBudgetMonth);

        if (requestId === budgetRequestIdRef.current) {
          setBudgets(response.data);
        }
      } catch (error) {
        console.error("Failed to load dashboard budgets:", error);

        if (requestId === budgetRequestIdRef.current) {
          setBudgets([]);
          setBudgetErrorMessage(
            "We could not load your budgets. Please check your connection and try again."
          );
        }
      } finally {
        if (requestId === budgetRequestIdRef.current) {
          setIsBudgetLoading(false);
        }
      }
    }

    loadDashboardBudgets();

    return () => {
      if (requestId === budgetRequestIdRef.current) {
        budgetRequestIdRef.current += 1;
      }
    };
  }, [selectedBudgetMonth, budgetRetryCount]);

  const handleBudgetMonthChange = useCallback((month) => {
    if (month) {
      setSelectedBudgetMonth(month);
    }
  }, []);

  const handleBudgetRetry = useCallback(() => {
    setBudgetRetryCount((count) => count + 1);
  }, []);

  const totals = useMemo(
    () => calculateDashboardTotals(transactions),
    [transactions]
  );

  const spendingByCategory = useMemo(
    () => getSpendingByCategory(transactions),
    [transactions]
  );

  const recentTransactions = useMemo(
    () => getFiveMostRecentTransactions(transactions),
    [transactions]
  );

  const monthlyInsights = useMemo(
    () =>
      generateMonthlyInsights(
        transactions,
        budgets,
        selectedBudgetMonth
      ),
    [transactions, budgets, selectedBudgetMonth]
  );

  if (isLoading) {
    return (
      <section className="dashboard-state" role="status" aria-live="polite">
        <LoaderCircle className="spin" size={30} aria-hidden="true" />
        <h2>Loading dashboard</h2>
        <p>Fetching your transactions from FinSight.</p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="dashboard-state dashboard-error" role="alert">
        <AlertCircle size={32} aria-hidden="true" />
        <h2>Dashboard unavailable</h2>
        <p>{errorMessage}</p>
        <button
          type="button"
          className="retry-button"
          onClick={loadTransactions}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Try again
        </button>
      </section>
    );
  }

  const dashboardTotals =
    transactions.length === 0 ? EMPTY_TOTALS : totals;

  const hasTransactions = transactions.length > 0;

  return (
    <div className="dashboard-page">
      <div className="dashboard-introduction">
        <div>
          <p className="section-eyebrow">Financial overview</p>
          <h2>Your money at a glance</h2>
        </div>

        <p className="dashboard-count">
          {hasTransactions
            ? `${transactions.length} transactions loaded`
            : "No transactions loaded"}
        </p>
      </div>

      <DashboardSummaryCards totals={dashboardTotals} />

      <DashboardBudgetSection
        budgets={budgets}
        month={selectedBudgetMonth}
        onMonthChange={handleBudgetMonthChange}
        isLoading={isBudgetLoading}
        errorMessage={budgetErrorMessage}
        onRetry={handleBudgetRetry}
      />

      {!isBudgetLoading && !budgetErrorMessage && (
        <DashboardInsightsSection insights={monthlyInsights} />
      )}

      {!hasTransactions ? (
        <section className="dashboard-empty-database" aria-live="polite">
          <h2>No transactions yet</h2>
          <p>
            Your dashboard is ready, but there are no transactions to
            summarise. Totals are showing ₹0.00 and charts will populate
            automatically once transactions are added.
          </p>
        </section>
      ) : (
        <>
          <DashboardCharts
            totals={dashboardTotals}
            spendingByCategory={spendingByCategory}
          />

          <RecentTransactions transactions={recentTransactions} />
        </>
      )}
    </div>
  );
}

export default DashboardPage;
