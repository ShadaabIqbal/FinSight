const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Amounts are stored as integer paise. For calculations, keep the
 * integer paise total exact and convert only for display.
 */
export function formatPaiseAsRupees(amountPaise) {
  return rupeeFormatter.format(amountPaise / 100);
}

export function calculateDashboardTotals(transactions) {
  let totalIncomePaise = 0;
  let totalExpensesPaise = 0;

  for (const transaction of transactions) {
    if (transaction.type === "income") {
      totalIncomePaise += transaction.amountPaise;
    } else if (transaction.type === "expense") {
      totalExpensesPaise += transaction.amountPaise;
    }
  }

  return {
    totalIncomePaise,
    totalExpensesPaise,
    balancePaise: totalIncomePaise - totalExpensesPaise,
  };
}

export function getSpendingByCategory(transactions) {
  const spendingByCategory = new Map();

  for (const transaction of transactions) {
    if (transaction.type !== "expense") {
      continue;
    }

    const category = transaction.category?.trim().toLowerCase() || "uncategorised";
    spendingByCategory.set(
      category,
      (spendingByCategory.get(category) ?? 0) + transaction.amountPaise,
    );
  }

  return [...spendingByCategory.entries()]
    .map(([category, amountPaise]) => ({ category, amountPaise }))
    .sort((a, b) => b.amountPaise - a.amountPaise);
}

export function getFiveMostRecentTransactions(transactions) {
  return [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
}

export function formatTransactionDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
