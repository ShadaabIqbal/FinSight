import { useEffect, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import {
  buildBudgetPayload,
  getBudgetFormValues,
  validateBudgetForm,
} from "../../utils/budgetForm.js";

function BudgetFormModal({
  budget,
  selectedMonth,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(budget);
  const [values, setValues] = useState(() =>
    getBudgetFormValues(budget, selectedMonth),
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

    const validationErrors = validateBudgetForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await onSubmit(buildBudgetPayload(values));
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
        className="budget-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-form-title"
      >
        <div className="modal-header">
          <div>
            <p className="section-eyebrow">
              {isEditing ? "Edit budget" : "New monthly budget"}
            </p>
            <h2 id="budget-form-title">
              {isEditing ? "Edit budget" : "Create budget"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button modal-close-button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close budget form"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <form className="budget-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            <span>Category *</span>
            <input
              type="text"
              name="category"
              value={values.category}
              onChange={updateField}
              placeholder="e.g. groceries"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? "budget-category-error" : undefined}
            />
            {errors.category ? (
              <small id="budget-category-error" className="field-error">
                {errors.category}
              </small>
            ) : null}
          </label>

          <label className="form-field">
            <span>Month *</span>
            <input
              type="month"
              name="month"
              value={values.month}
              onChange={updateField}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.month)}
              aria-describedby={errors.month ? "budget-month-error" : undefined}
            />
            {errors.month ? (
              <small id="budget-month-error" className="field-error">
                {errors.month}
              </small>
            ) : null}
          </label>

          <label className="form-field form-field-wide">
            <span>Budget amount (₹) *</span>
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
                errors.amountRupees ? "budget-amount-error" : undefined
              }
            />
            {errors.amountRupees ? (
              <small id="budget-amount-error" className="field-error">
                {errors.amountRupees}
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
                "Create budget"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default BudgetFormModal;
