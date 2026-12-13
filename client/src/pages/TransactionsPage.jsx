import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Plus,
  RefreshCw,
} from "lucide-react";
import TransactionFilters from "../components/transactions/TransactionFilters.jsx";
import TransactionFormModal from "../components/transactions/TransactionFormModal.jsx";
import TransactionsTable from "../components/transactions/TransactionsTable.jsx";
import DeleteTransactionDialog from "../components/transactions/DeleteTransactionDialog.jsx";
import {
  createTransaction,
  deleteTransaction,
  fetchTransactionsPage,
  updateTransaction,
} from "../services/transactionService.js";
import { getApiErrorMessage } from "../utils/transactionForm.js";

const PAGE_SIZE = 10;

const EMPTY_FILTERS = {
  search: "",
  type: "",
  category: "",
  startDate: "",
  endDate: "",
};

function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formTransaction, setFormTransaction] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTransactionRecord, setDeleteTransactionRecord] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadRequestIdRef = useRef(0);
  const searchTimerRef = useRef(null);

  /**
   * One explicit loader for every list state transition.
   *
   * Callers pass the complete next query object, so filters and pagination
   * never depend on stale React state or timers. `showBlockingLoader`
   * is used only by the initial mount load; later reloads keep the
   * existing rows visible and show the refresh indicator instead.
   */
  const loadTransactions = useCallback(
    async (nextParams, { showBlockingLoader = false } = {}) => {
      const requestId = loadRequestIdRef.current + 1;
      loadRequestIdRef.current = requestId;

      if (showBlockingLoader) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }

      setErrorMessage("");

      try {
        const result = await fetchTransactionsPage(nextParams);

        if (requestId !== loadRequestIdRef.current) {
          return result;
        }

        setTransactions(result.data);
        setTotalCount(result.count);
        setTotalPages(result.totalPages);
        setPage(result.page);

        return result;
      } catch (error) {
        if (requestId === loadRequestIdRef.current) {
          console.error("Failed to load transactions:", error);
          setErrorMessage(
            getApiErrorMessage(
              error,
              "We could not load your transactions. Please try again.",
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
        await loadTransactions(
          { page: 1, limit: PAGE_SIZE, ...EMPTY_FILTERS },
          { showBlockingLoader: true },
        );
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

      if (searchTimerRef.current) {
        window.clearTimeout(searchTimerRef.current);
      }
    };
  }, [loadTransactions]);

  useEffect(() => {
    if (!isFormOpen && !deleteTransactionRecord) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [deleteTransactionRecord, isFormOpen]);

  function buildParams(overrides = {}) {
    return {
      page,
      limit: PAGE_SIZE,
      search: appliedSearch,
      type: typeFilter,
      category: categoryFilter,
      startDate,
      endDate,
      ...overrides,
    };
  }

  function reloadWithParams(params) {
    loadTransactions(params).catch(() => {});
  }

  function handleSearchChange(value) {
    setSearchInput(value);
    setSuccessMessage("");

    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = window.setTimeout(() => {
      const nextSearch = value.trim();
      setAppliedSearch(nextSearch);
      setPage(1);

      reloadWithParams(buildParams({ page: 1, search: nextSearch }));
    }, 400);
  }

  function handleTypeChange(value) {
    setTypeFilter(value);
    setSuccessMessage("");
    setPage(1);

    reloadWithParams(buildParams({ page: 1, type: value }));
  }

  function handleCategoryChange(value) {
    setCategoryFilter(value);
    setSuccessMessage("");
    setPage(1);

    reloadWithParams(buildParams({ page: 1, category: value.trim() }));
  }

  function handleStartDateChange(value) {
    setStartDate(value);
    setSuccessMessage("");
    setPage(1);

    reloadWithParams(buildParams({ page: 1, startDate: value }));
  }

  function handleEndDateChange(value) {
    setEndDate(value);
    setSuccessMessage("");
    setPage(1);

    reloadWithParams(buildParams({ page: 1, endDate: value }));
  }

  function handleClearFilters() {
    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current);
    }

    setSearchInput("");
    setAppliedSearch("");
    setTypeFilter("");
    setCategoryFilter("");
    setStartDate("");
    setEndDate("");
    setSuccessMessage("");
    setPage(1);

    reloadWithParams({ page: 1, limit: PAGE_SIZE, ...EMPTY_FILTERS });
  }

  function handlePreviousPage() {
    if (page <= 1 || isLoading || isRefreshing) {
      return;
    }

    const previousPage = page - 1;
    setSuccessMessage("");
    setPage(previousPage);

    reloadWithParams(buildParams({ page: previousPage }));
  }

  function handleNextPage() {
    if (page >= totalPages || isLoading || isRefreshing) {
      return;
    }

    const nextPage = page + 1;
    setSuccessMessage("");
    setPage(nextPage);

    reloadWithParams(buildParams({ page: nextPage }));
  }

  function openCreateForm() {
    setFormTransaction(null);
    setFormError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(transaction) {
    setFormTransaction(transaction);
    setFormError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    if (isSubmittingForm) {
      return;
    }

    setIsFormOpen(false);
    setFormTransaction(null);
    setFormError("");
  }

  async function handleFormSubmit(payload) {
    if (isSubmittingForm) {
      return;
    }

    const isEditing = Boolean(formTransaction);
    setIsSubmittingForm(true);
    setFormError("");

    try {
      if (isEditing) {
        await updateTransaction(formTransaction._id, payload);
      } else {
        await createTransaction(payload);
      }

      setIsFormOpen(false);
      setFormTransaction(null);
      setSuccessMessage(
        isEditing
          ? "Transaction updated successfully."
          : "Transaction created successfully.",
      );

      if (isEditing) {
        // Refresh the current filtered/page view so the edited row is
        // confirmed by the server before it is displayed.
        await loadTransactions(buildParams()).catch(() => {});
      } else {
        // A new newest-first record belongs on the unfiltered first page.
        setSearchInput("");
        setAppliedSearch("");
        setTypeFilter("");
        setCategoryFilter("");
        setStartDate("");
        setEndDate("");
        setPage(1);

        await loadTransactions(
          { page: 1, limit: PAGE_SIZE, ...EMPTY_FILTERS },
        ).catch(() => {});
      }
    } catch (error) {
      console.error("Failed to save transaction:", error);
      setFormError(
        getApiErrorMessage(
          error,
          "We could not save this transaction. Please try again.",
        ),
      );
    } finally {
      setIsSubmittingForm(false);
    }
  }

  function openDeleteDialog(transaction) {
    setDeleteTransactionRecord(transaction);
    setDeleteError("");
    setSuccessMessage("");
  }

  function closeDeleteDialog() {
    if (isDeleting) {
      return;
    }

    setDeleteTransactionRecord(null);
    setDeleteError("");
  }

  async function handleConfirmDelete() {
    if (!deleteTransactionRecord || isDeleting) {
      return;
    }

    const transactionToDelete = deleteTransactionRecord;
    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteTransaction(transactionToDelete._id);

      setDeleteTransactionRecord(null);
      setSuccessMessage("Transaction deleted successfully.");

      const currentParams = buildParams();
      const result = await loadTransactions(currentParams).catch(() => null);

      if (result && result.data.length === 0 && result.page > 1) {
        const previousPage = result.page - 1;
        setPage(previousPage);
        await loadTransactions(
          buildParams({ page: previousPage }),
        ).catch(() => {});
      }
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      setDeleteError(
        getApiErrorMessage(
          error,
          "We could not delete this transaction. It has not been removed.",
        ),
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function handleRetry() {
    reloadWithParams(buildParams());
  }

  const filters = (
    <TransactionFilters
      searchInput={searchInput}
      typeFilter={typeFilter}
      categoryFilter={categoryFilter}
      startDate={startDate}
      endDate={endDate}
      page={page}
      totalPages={totalPages}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      onSearchChange={handleSearchChange}
      onTypeChange={handleTypeChange}
      onCategoryChange={handleCategoryChange}
      onStartDateChange={handleStartDateChange}
      onEndDateChange={handleEndDateChange}
      onClearFilters={handleClearFilters}
      onPreviousPage={handlePreviousPage}
      onNextPage={handleNextPage}
    />
  );

  if (isLoading) {
    return (
      <div className="transactions-page">
        {filters}
        <section className="transactions-state" role="status" aria-live="polite">
          <LoaderCircle className="spin" size={30} aria-hidden="true" />
          <h2>Loading transactions</h2>
          <p>Fetching your records from FinSight.</p>
        </section>
      </div>
    );
  }

  if (errorMessage && transactions.length === 0) {
    return (
      <div className="transactions-page">
        {filters}
        <section className="transactions-state transactions-error" role="alert">
          <AlertCircle size={32} aria-hidden="true" />
          <h2>Transactions unavailable</h2>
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
    <div className="transactions-page">
      <div className="transactions-header">
        <div>
          <p className="section-eyebrow">Transaction management</p>
          <h2>Your transactions</h2>
          <p className="transactions-subtitle">
            Search, filter, and manage income and expenses.
          </p>
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={openCreateForm}
          disabled={isLoading || isRefreshing}
        >
          <Plus size={18} aria-hidden="true" />
          Add Transaction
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

      {filters}

      <section className="transactions-card" aria-label="Transactions list">
        <div className="transactions-results-bar">
          <p aria-live="polite">
            Showing {transactions.length} of {totalCount} transactions
          </p>
          {isRefreshing ? (
            <span className="refreshing-indicator">
              <LoaderCircle className="spin" size={16} aria-hidden="true" />
              Refreshing...
            </span>
          ) : null}
        </div>

        {transactions.length === 0 ? (
          <div className="transactions-empty" aria-live="polite">
            <h3>No transactions found</h3>
            <p>
              Try another search or filter, clear the filters, or add a new
              transaction.
            </p>
            <div className="empty-state-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={handleClearFilters}
                disabled={isRefreshing}
              >
                Clear filters
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={openCreateForm}
                disabled={isRefreshing}
              >
                <Plus size={16} aria-hidden="true" />
                Add Transaction
              </button>
            </div>
          </div>
        ) : (
          <TransactionsTable
            transactions={transactions}
            isRefreshing={isRefreshing}
            onEdit={openEditForm}
            onDelete={openDeleteDialog}
          />
        )}
      </section>

      {isFormOpen ? (
        <TransactionFormModal
          key={formTransaction?._id ?? "create-transaction"}
          transaction={formTransaction}
          isSubmitting={isSubmittingForm}
          submitError={formError}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
        />
      ) : null}

      <DeleteTransactionDialog
        transaction={deleteTransactionRecord}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={closeDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default TransactionsPage;
