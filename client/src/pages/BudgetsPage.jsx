import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  LoaderCircle,
  Plus,
  RefreshCw,
} from "lucide-react";
import BudgetFormModal from "../components/budgets/BudgetFormModal.jsx";
import BudgetList from "../components/budgets/BudgetList.jsx";
import DeleteBudgetDialog from "../components/budgets/DeleteBudgetDialog.jsx";
import {
  createBudget,
  deleteBudget,
  fetchBudgets,
  updateBudget,
} from "../services/budgetService.js";
import {
  formatBudgetMonth,
  getCurrentMonthValue,
} from "../utils/budgetForm.js";
import { getApiErrorMessage } from "../utils/transactionForm.js";

function BudgetsPage() {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthValue);
  const [budgets, setBudgets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formBudget, setFormBudget] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteBudgetRecord, setDeleteBudgetRecord] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadRequestIdRef = useRef(0);

  const loadBudgets = useCallback(
    async (month, { showBlockingLoader = false } = {}) => {
      const requestId = loadRequestIdRef.current + 1;
      loadRequestIdRef.current = requestId;

      if (showBlockingLoader) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }

      setErrorMessage("");

      try {
        const result = await fetchBudgets(month);

        if (requestId !== loadRequestIdRef.current) {
          return result;
        }

        setBudgets(result.data);
        return result;
      } catch (error) {
        if (requestId === loadRequestIdRef.current) {
          console.error("Failed to load budgets:", error);
          setErrorMessage(
            getApiErrorMessage(
              error,
              "We could not load your budgets. Please try again.",
            ),
          );
        }

        throw error;
      } finally {
        if (requestId === loadRequestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadOnMount() {
      try {
        await loadBudgets(getCurrentMonthValue(), {
          showBlockingLoader: true,
        });
      } catch {
        if (!isMounted) {
          return;
        }
      }
    }

    loadOnMount();

    return () => {
      isMounted = false;
      loadRequestIdRef.current += 1;
    };
  }, [loadBudgets]);

  useEffect(() => {
    if (!isFormOpen && !deleteBudgetRecord) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [deleteBudgetRecord, isFormOpen]);

  function handleMonthChange(event) {
    const nextMonth = event.target.value;

    if (!nextMonth) {
      return;
    }

    setSelectedMonth(nextMonth);
    setSuccessMessage("");
    loadBudgets(nextMonth).catch(() => {});
  }

  function handleRetry() {
    if (!selectedMonth) {
      return;
    }

    loadBudgets(selectedMonth).catch(() => {});
  }

  function openCreateForm() {
    setFormBudget(null);
    setFormError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(budget) {
    setFormBudget(budget);
    setFormError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    if (isSubmittingForm) {
      return;
    }

    setIsFormOpen(false);
    setFormBudget(null);
    setFormError("");
  }

  async function handleFormSubmit(payload) {
    if (isSubmittingForm) {
      return;
    }

    const isEditing = Boolean(formBudget);
    setIsSubmittingForm(true);
    setFormError("");

    try {
      if (isEditing) {
        await updateBudget(formBudget._id, payload);
      } else {
        await createBudget(payload);
      }

      setIsFormOpen(false);
      setFormBudget(null);
      setSuccessMessage(
        isEditing ? "Budget updated successfully." : "Budget created successfully.",
      );

      const monthToLoad = payload.month || selectedMonth;

      if (monthToLoad !== selectedMonth) {
        setSelectedMonth(monthToLoad);
      }

      await loadBudgets(monthToLoad).catch(() => {});
    } catch (error) {
      console.error("Failed to save budget:", error);

      const message =
        error?.response?.status === 409
          ? "A budget already exists for this category and month. Edit the existing budget instead."
          : getApiErrorMessage(
              error,
              "We could not save this budget. Please try again.",
            );

      setFormError(message);
    } finally {
      setIsSubmittingForm(false);
    }
  }

  function openDeleteDialog(budget) {
    setDeleteBudgetRecord(budget);
    setDeleteError("");
    setSuccessMessage("");
  }

  function closeDeleteDialog() {
    if (isDeleting) {
      return;
    }

    setDeleteBudgetRecord(null);
    setDeleteError("");
  }

  async function handleConfirmDelete() {
    if (!deleteBudgetRecord || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteBudget(deleteBudgetRecord._id);
      setDeleteBudgetRecord(null);
      setSuccessMessage("Budget deleted successfully.");
      await loadBudgets(selectedMonth).catch(() => {});
    } catch (error) {
      console.error("Failed to delete budget:", error);
      setDeleteError(
        getApiErrorMessage(
          error,
          "We could not delete this budget. It has not been removed.",
        ),
      );
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="budgets-page">
        <section className="budgets-state" role="status" aria-live="polite">
          <LoaderCircle className="spin" size={30} aria-hidden="true" />
          <h2>Loading budgets</h2>
          <p>Fetching your monthly budgets from FinSight.</p>
        </section>
      </div>
    );
  }

  if (errorMessage && budgets.length === 0) {
    return (
      <div className="budgets-page">
        <section className="budgets-state budgets-error" role="alert">
          <AlertCircle size={32} aria-hidden="true" />
          <h2>Budgets unavailable</h2>
          <p>{errorMessage}</p>
          <button
            type="button"
            className="primary-button"
            onClick={handleRetry}
            disabled={isRefreshing}
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try again
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="budgets-page">
      <div className="transactions-header budgets-header">
        <div>
          <p className="section-eyebrow">Monthly planning</p>
          <h2>Budgets</h2>
          <p className="transactions-subtitle">
            Compare monthly category spending with your allocated budget.
          </p>
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={openCreateForm}
          disabled={isLoading || isRefreshing}
        >
          <Plus size={18} aria-hidden="true" />
          Add Budget
        </button>
      </div>

      {successMessage ? (
        <p className="success-alert" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          {successMessage}
        </p>
      ) : null}

      {errorMessage ? (
        <div className="inline-error" role="alert">
          <span>
            <AlertCircle size={18} aria-hidden="true" />
            {errorMessage}
          </span>
          <button
            type="button"
            className="secondary-button inline-retry-button"
            onClick={handleRetry}
            disabled={isRefreshing}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : null}

      <section className="transactions-card budgets-toolbar" aria-label="Budget month selector">
        <label className="filter-field budget-month-field">
          <span>
            <CalendarDays size={16} aria-hidden="true" /> Month
          </span>
          <input
            type="month"
            value={selectedMonth}
            onChange={handleMonthChange}
            disabled={isRefreshing}
            aria-label="Select budget month"
          />
        </label>

        <div className="budgets-toolbar-summary">
          <strong>{formatBudgetMonth(selectedMonth)}</strong>
          <span aria-live="polite">
            {budgets.length} {budgets.length === 1 ? "budget" : "budgets"}
          </span>
          {isRefreshing ? (
            <span className="refreshing-indicator">
              <LoaderCircle className="spin" size={16} aria-hidden="true" />
              Refreshing...
            </span>
          ) : null}
        </div>
      </section>

      {budgets.length === 0 ? (
        <section className="budgets-empty" aria-live="polite">
          <h3>No budgets for {formatBudgetMonth(selectedMonth)}</h3>
          <p>
            Create a budget for a category in this month to start tracking
            spending against your plan.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={openCreateForm}
            disabled={isRefreshing}
          >
            <Plus size={16} aria-hidden="true" />
            Add Budget
          </button>
        </section>
      ) : (
        <BudgetList
          budgets={budgets}
          onEdit={openEditForm}
          onDelete={openDeleteDialog}
        />
      )}

      {isFormOpen ? (
        <BudgetFormModal
          key={formBudget?._id ?? "create-budget"}
          budget={formBudget}
          selectedMonth={selectedMonth}
          isSubmitting={isSubmittingForm}
          submitError={formError}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
        />
      ) : null}

      <DeleteBudgetDialog
        budget={deleteBudgetRecord}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={closeDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default BudgetsPage;
