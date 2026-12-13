import { LoaderCircle, TriangleAlert } from "lucide-react";
import { formatPaiseAsRupees } from "../../utils/dashboardData.js";

function DeleteTransactionDialog({
  transaction,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}) {
  if (!transaction) {
    return null;
  }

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
        aria-labelledby="delete-transaction-title"
        aria-describedby="delete-transaction-description"
      >
        <span className="delete-dialog-icon" aria-hidden="true">
          <TriangleAlert size={24} />
        </span>

        <h2 id="delete-transaction-title">Delete this transaction?</h2>
        <p id="delete-transaction-description" className="delete-description">
          <strong>{transaction.title}</strong> ·{" "}
          {formatPaiseAsRupees(transaction.amountPaise)} will be permanently
          removed. This action cannot be undone.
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
              "Delete transaction"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

export default DeleteTransactionDialog;
