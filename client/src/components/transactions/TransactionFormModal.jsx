import { useEffect, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import {
  buildTransactionPayload,
  getTransactionFormValues,
  validateTransactionForm,
} from "../../utils/transactionForm.js";

function TransactionFormModal({
  transaction,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(transaction);
  const [values, setValues] = useState(() =>
    getTransactionFormValues(transaction),
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isSubmitting, onClose]);

  function updateField(event) {
    const { name, value } = event.target;

    setValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: undefined,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const validationErrors = validateTransactionForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await onSubmit(buildTransactionPayload(values));
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        className="transaction-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-form-title"
      >
        <div className="modal-header">
          <div>
            <p className="section-eyebrow">
              {isEditing ? "Edit transaction" : "New transaction"}
            </p>
            <h2 id="transaction-form-title">
              {isEditing ? "Edit transaction" : "Add transaction"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button modal-close-button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close transaction form"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field form-field-wide">
            <span>Title *</span>
            <input
              type="text"
              name="title"
              value={values.title}
              onChange={updateField}
              placeholder="e.g. Grocery shopping"
              maxLength={100}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title ? (
              <small id="title-error" className="field-error">
                {errors.title}
              </small>
            ) : null}
          </label>

          <label className="form-field">
            <span>Type *</span>
            <select
              name="type"
              value={values.type}
              onChange={updateField}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.type)}
              aria-describedby={errors.type ? "type-error" : undefined}
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            {errors.type ? (
              <small id="type-error" className="field-error">
                {errors.type}
              </small>
            ) : null}
          </label>

          <label className="form-field">
            <span>Amount (₹) *</span>
            <input
              type="text"
              name="amountRupees"
              value={values.amountRupees}
              onChange={updateField}
              placeholder="0.00"
              inputMode="decimal"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.amountRupees)}
              aria-describedby={
                errors.amountRupees ? "amount-error" : undefined
              }
            />
            {errors.amountRupees ? (
              <small id="amount-error" className="field-error">
                {errors.amountRupees}
              </small>
            ) : null}
          </label>

          <label className="form-field">
            <span>Category *</span>
            <input
              type="text"
              name="category"
              value={values.category}
              onChange={updateField}
              placeholder="e.g. food"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? "category-error" : undefined}
            />
            {errors.category ? (
              <small id="category-error" className="field-error">
                {errors.category}
              </small>
            ) : null}
          </label>

          <label className="form-field">
            <span>Date *</span>
            <input
              type="date"
              name="date"
              value={values.date}
              onChange={updateField}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? "date-error" : undefined}
            />
            {errors.date ? (
              <small id="date-error" className="field-error">
                {errors.date}
              </small>
            ) : null}
          </label>

          <label className="form-field form-field-wide">
            <span>Notes (optional)</span>
            <textarea
              name="notes"
              value={values.notes}
              onChange={updateField}
              placeholder="Add an optional note"
              rows="4"
              maxLength={500}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.notes)}
              aria-describedby={errors.notes ? "notes-error" : undefined}
            />
            {errors.notes ? (
              <small id="notes-error" className="field-error">
                {errors.notes}
              </small>
            ) : null}
          </label>

          {submitError ? (
            <p className="form-submit-error" role="alert">
              {submitError}
            </p>
          ) : null}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="primary-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="spin" size={17} aria-hidden="true" />
                  Saving...
                </>
              ) : isEditing ? (
                "Save changes"
              ) : (
                "Add transaction"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TransactionFormModal;
