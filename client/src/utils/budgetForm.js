const BUDGET_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function getCurrentMonthValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

export function formatBudgetMonth(month) {
  if (!isBudgetMonth(month)) {
    return month;
  }

  const [yearText, monthText] = month.split("-");
  const date = new Date(Date.UTC(Number(yearText), Number(monthText) - 1, 1));

  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function isBudgetMonth(value) {
  return typeof value === "string" && BUDGET_MONTH_PATTERN.test(value.trim());
}

/**
 * Budget status is intentionally derived from the backend's calculated
 * spent/allocated values. The progress percentage displayed to the user
 * is never capped; only the visual bar width is capped in CSS/component
 * calculations.
 */
export function getBudgetStatus(budget) {
  if (budget?.isOverspent || budget?.progressPercent > 100) {
    return {
      key: "overspent",
      label: "Overspent",
      description: "Spending is above the allocated budget.",
    };
  }

  if (budget?.progressPercent >= 90) {
    return {
      key: "critical",
      label: "Critical",
      description: "Almost all of this budget has been used.",
    };
  }

  if (budget?.progressPercent >= 75) {
    return {
      key: "warning",
      label: "Warning",
      description: "Most of this budget has already been used.",
    };
  }

  return {
    key: "normal",
    label: "On track",
    description: "Spending is within the allocated budget.",
  };
}

export function getBudgetProgressBarWidth(progressPercent) {
  if (!Number.isFinite(progressPercent) || progressPercent <= 0) {
    return 0;
  }

  return Math.min(progressPercent, 100);
}

export function getBudgetFormValues(
  budget = null,
  selectedMonth = getCurrentMonthValue(),
) {
  if (!budget) {
    return {
      category: "",
      month: selectedMonth,
      amountRupees: "",
    };
  }

  return {
    category: budget.category ?? "",
    month: budget.month ?? selectedMonth,
    amountRupees: convertPaiseToRupeeInput(budget.amountPaise),
  };
}

export function validateBudgetForm(values) {
  const errors = {};

  if (!values.category?.trim()) {
    errors.category = "Category is required.";
  }

  if (!isBudgetMonth(values.month)) {
    errors.month = "Please select a valid month.";
  }

  const amountRupees = values.amountRupees?.trim() ?? "";

  if (!amountRupees) {
    errors.amountRupees = "Budget amount is required.";
  } else {
    const amountPaise = convertRupeesToPaise(amountRupees);

    if (amountPaise === null) {
      errors.amountRupees =
        "Enter a valid amount with up to two decimal places, such as 5000.00.";
    } else if (amountPaise <= 0) {
      errors.amountRupees = "Budget amount must be greater than zero.";
    }
  }

  return errors;
}

export function buildBudgetPayload(values) {
  const amountPaise = convertRupeesToPaise(values.amountRupees);

  if (amountPaise === null || amountPaise <= 0) {
    throw new Error("Enter a valid budget amount greater than zero.");
  }

  return {
    category: values.category.trim(),
    month: values.month,
    amountPaise,
  };
}

function convertRupeesToPaise(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmedValue = value.trim();
  const pattern = /^\d+(?:\.\d{0,2})?$/;

  if (!pattern.test(trimmedValue)) {
    return null;
  }

  const [rupeesPart, paisePart = ""] = trimmedValue.split(".");
  const normalizedPaisePart = `${paisePart}00`.slice(0, 2);
  const paiseText = `${rupeesPart}${normalizedPaisePart}`.replace(/^0+(?=\d)/, "");
  const amountPaise = Number(paiseText);

  return Number.isSafeInteger(amountPaise) ? amountPaise : null;
}

function convertPaiseToRupeeInput(amountPaise) {
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    return "";
  }

  const rupees = Math.floor(amountPaise / 100);
  const paise = amountPaise % 100;

  return `${rupees}.${String(paise).padStart(2, "0")}`;
}
