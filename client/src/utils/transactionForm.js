const RUPEES_PATTERN = /^\d+(?:\.\d{0,2})?$/;
const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(value) {
  if (!DATE_INPUT_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Convert a user-entered rupee string to integer paise without using
 * floating-point multiplication for the payload.
 *
 * Examples:
 * - "12"    -> 1200
 * - "12.3"  -> 1230
 * - "12.34" -> 1234
 */
export function convertRupeesToPaise(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmedValue = value.trim();

  if (!RUPEES_PATTERN.test(trimmedValue)) {
    return null;
  }

  const [rupeesPart, paisePart = ""] = trimmedValue.split(".");
  const normalizedPaisePart = `${paisePart}00`.slice(0, 2);
  const paiseText = `${rupeesPart}${normalizedPaisePart}`.replace(/^0+(?=\d)/, "");
  const amountPaise = Number(paiseText);

  return Number.isSafeInteger(amountPaise) ? amountPaise : null;
}

export function convertPaiseToRupeeInput(amountPaise) {
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    return "";
  }

  const rupees = Math.floor(amountPaise / 100);
  const paise = amountPaise % 100;

  return `${rupees}.${String(paise).padStart(2, "0")}`;
}

export function getTodayInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getTransactionFormValues(transaction = null) {
  if (!transaction) {
    return {
      title: "",
      type: "expense",
      amountRupees: "",
      category: "",
      date: getTodayInputValue(),
      notes: "",
    };
  }

  return {
    title: transaction.title ?? "",
    type: transaction.type ?? "expense",
    amountRupees: convertPaiseToRupeeInput(transaction.amountPaise),
    category: transaction.category ?? "",
    date: transaction.date ? String(transaction.date).slice(0, 10) : "",
    notes: transaction.notes ?? "",
  };
}

export function validateTransactionForm(values) {
  const errors = {};

  const title = values.title?.trim() ?? "";
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 100) {
    errors.title = "Title must be 100 characters or fewer.";
  }

  if (!["income", "expense"].includes(values.type)) {
    errors.type = "Please choose income or expense.";
  }

  const amountRupees = values.amountRupees?.trim() ?? "";
  if (!amountRupees) {
    errors.amountRupees = "Amount is required.";
  } else {
    const amountPaise = convertRupeesToPaise(amountRupees);

    if (amountPaise === null) {
      errors.amountRupees =
        "Enter a valid amount with up to two decimal places, such as 1234.56.";
    } else if (amountPaise <= 0) {
      errors.amountRupees = "Amount must be greater than zero.";
    }
  }

  const category = values.category?.trim() ?? "";
  if (!category) {
    errors.category = "Category is required.";
  }

  const date = values.date?.trim() ?? "";
  if (!date) {
    errors.date = "Date is required.";
  } else if (!isValidCalendarDate(date)) {
    errors.date = "Please enter a valid date.";
  }

  const notes = values.notes?.trim() ?? "";
  if (notes.length > 500) {
    errors.notes = "Notes must be 500 characters or fewer.";
  }

  return errors;
}

export function buildTransactionPayload(values) {
  const amountPaise = convertRupeesToPaise(values.amountRupees);

  if (amountPaise === null || amountPaise <= 0) {
    throw new Error("Enter a valid amount greater than zero.");
  }

  return {
    title: values.title.trim(),
    type: values.type,
    amountPaise,
    category: values.category.trim(),
    date: values.date,
    notes: values.notes.trim(),
  };
}

export function getApiErrorMessage(error, fallbackMessage) {
  const apiMessage = error?.response?.data?.message;

  if (typeof apiMessage === "string" && apiMessage.trim()) {
    return apiMessage;
  }

  if (error?.code === "ERR_NETWORK") {
    return "We could not reach the FinSight server. Please check that the backend is running and try again.";
  }

  return fallbackMessage;
}

export function formatAppliedCategory(category) {
  const trimmedCategory = category?.trim().toLowerCase();

  if (!trimmedCategory) {
    return "Uncategorised";
  }

  return trimmedCategory
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}
