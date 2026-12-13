import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
} from "lucide-react";

function TransactionFilters({
  searchInput,
  typeFilter,
  categoryFilter,
  startDate,
  endDate,
  page,
  totalPages,
  isLoading,
  isRefreshing,
  onSearchChange,
  onTypeChange,
  onCategoryChange,
  onStartDateChange,
  onEndDateChange,
  onClearFilters,
  onPreviousPage,
  onNextPage,
}) {
  const isBusy = isLoading || isRefreshing;

  return (
    <section className="transactions-card filters-card" aria-label="Transaction filters">
      <div className="filters-grid">
        <label className="filter-field filter-search">
          <span>Search</span>
          <div className="search-input-wrap">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search title, notes, or category"
              disabled={isBusy}
            />
          </div>
        </label>

        <label className="filter-field">
          <span>Type</span>
          <select
            value={typeFilter}
            onChange={(event) => onTypeChange(event.target.value)}
            disabled={isBusy}
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>

        <label className="filter-field">
          <span>Category</span>
          <input
            type="text"
            value={categoryFilter}
            onChange={(event) => onCategoryChange(event.target.value)}
            placeholder="e.g. food"
            disabled={isBusy}
          />
        </label>

        <label className="filter-field">
          <span>Start date</span>
          <input
            type="date"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
            disabled={isBusy}
          />
        </label>

        <label className="filter-field">
          <span>End date</span>
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => onEndDateChange(event.target.value)}
            disabled={isBusy}
          />
        </label>

        <div className="filter-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onClearFilters}
            disabled={isBusy}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Clear filters
          </button>
        </div>
      </div>

      <div className="pagination-bar" aria-label="Transaction pagination">
        <button
          type="button"
          className="secondary-button pagination-button"
          onClick={onPreviousPage}
          disabled={isBusy || page <= 1}
        >
          <ChevronLeft size={17} aria-hidden="true" />
          Previous
        </button>
        <span aria-live="polite">
          Page {page} of {Math.max(totalPages, 1)}
        </span>
        <button
          type="button"
          className="secondary-button pagination-button"
          onClick={onNextPage}
          disabled={isBusy || page >= totalPages}
        >
          Next
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export default TransactionFilters;
