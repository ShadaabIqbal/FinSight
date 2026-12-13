import { useEffect } from "react";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { formatPaiseAsRupees } from "../../utils/dashboardData.js";
import { formatAppliedCategory } from "../../utils/transactionForm.js";
import { formatBudgetMonth } from "../../utils/budgetForm.js";

function DeleteBudgetDialog({
  budget,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!budget) {
      return undefined;
    }

    function handleEscape(event) {
      if (event.key === "Escape" && !isDeleting) {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [budget, isDeleting, onCancel]);

  if (!budget) {
    return null;
  }

  const category = formatAppliedCategory(budget.category);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onCancel();
        }
      }}
    >
      <section
        className="delete-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-budget-title"
        aria-describedby="delete-budget-description"
      >
        <span className="delete-dialog-icon" aria-hidden="true">
          <TriangleAlert size={24} />
        </span>

        <h2 id="delete-budget-title">Delete this budget?</h2>
        <p id="delete-budget-description" className="delete-description">
          The <strong>{category}</strong> budget for{" "}
          <strong>{formatBudgetMonth(budget.month)}</strong> (
          {formatPaiseAsRupees(budget.amountPaise)}) will be removed.
          Transactions in this category will not be deleted.
        </p>

        {errorMessage ? (
          <p className="form-submit-error" role="alert">
            {errorMessage}
          </p>
        ) : null}

        <div className="modal-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="danger-button"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <LoaderCircle className="spin" size={17} aria-hidden="true" />
                Deleting...
              </>
            ) : (
              "Delete budget"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteBudgetDialog;
