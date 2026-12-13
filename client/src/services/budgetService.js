import axiosClient from "../api/axiosClient.js";

const BUDGETS_PATH = "/budgets";

function assertBudgetDataArray(data, message) {
  if (!Array.isArray(data)) {
    throw new Error(message);
  }
}

/**
 * Fetch budgets for one YYYY-MM month.
 *
 * The backend returns calculated spending fields on each budget:
 * spentPaise, remainingPaise, isOverspent, and progressPercent.
 */
export async function fetchBudgets(month) {
  const params = month ? { month } : {};
  const response = await axiosClient.get(BUDGETS_PATH, { params });

  assertBudgetDataArray(
    response.data?.data,
    "The budgets endpoint did not return a data array.",
  );

  return response.data;
}

export async function fetchBudgetById(id) {
  const response = await axiosClient.get(
    `${BUDGETS_PATH}/${encodeURIComponent(id)}`,
  );

  if (!response.data?.data || typeof response.data.data !== "object") {
    throw new Error("The budgets endpoint did not return a budget object.");
  }

  return response.data;
}

export async function createBudget(payload) {
  const response = await axiosClient.post(BUDGETS_PATH, payload);
  return response.data;
}

export async function updateBudget(id, payload) {
  const response = await axiosClient.patch(
    `${BUDGETS_PATH}/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data;
}

export async function deleteBudget(id) {
  const response = await axiosClient.delete(
    `${BUDGETS_PATH}/${encodeURIComponent(id)}`,
  );
  return response.data;
}
