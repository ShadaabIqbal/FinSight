import axiosClient from "../api/axiosClient.js";

const PAGE_LIMIT = 100;
const TRANSACTIONS_PATH = "/transactions";

/**
 * Fetch one server-filtered, server-paginated page of transactions.
 *
 * Optional filters are omitted when empty so the backend receives only
 * meaningful query parameters. The backend response is returned unchanged:
 * { success, count, page, limit, totalPages, data }.
 */
export async function fetchTransactionsPage({
  page = 1,
  limit = 10,
  search = "",
  type = "",
  category = "",
  startDate = "",
  endDate = "",
} = {}) {
  const params = { page, limit };

  const trimmedSearch = search.trim();
  const trimmedCategory = category.trim();

  if (trimmedSearch) {
    params.search = trimmedSearch;
  }

  if (type) {
    params.type = type;
  }

  if (trimmedCategory) {
    params.category = trimmedCategory;
  }

  if (startDate) {
    params.startDate = startDate;
  }

  if (endDate) {
    params.endDate = endDate;
  }

  const response = await axiosClient.get(TRANSACTIONS_PATH, { params });

  if (!Array.isArray(response.data?.data)) {
    throw new Error("The transactions endpoint did not return a data array.");
  }

  return response.data;
}

/**
 * Fetch every transaction page returned by the backend.
 *
 * The backend sorts by date descending and reports totalPages.
 * The Dashboard needs all records for accurate totals, so this
 * helper first requests page 1, reads totalPages, then requests
 * each remaining page sequentially.
 */
export async function fetchAllTransactions() {
  const firstResponse = await axiosClient.get(TRANSACTIONS_PATH, {
    params: { page: 1, limit: PAGE_LIMIT },
  });

  const { data, totalPages } = firstResponse.data;

  if (!Array.isArray(data)) {
    throw new Error("The transactions endpoint did not return a data array.");
  }

  const transactions = [...data];
  const lastPage = Number.isInteger(totalPages) && totalPages > 1 ? totalPages : 1;

  for (let page = 2; page <= lastPage; page += 1) {
    const response = await axiosClient.get(TRANSACTIONS_PATH, {
      params: { page, limit: PAGE_LIMIT },
    });

    if (!Array.isArray(response.data.data)) {
      throw new Error("The transactions endpoint did not return a data array.");
    }

    transactions.push(...response.data.data);
  }

  return transactions;
}

export async function createTransaction(payload) {
  const response = await axiosClient.post(TRANSACTIONS_PATH, payload);
  return response.data;
}

export async function updateTransaction(id, payload) {
  const response = await axiosClient.patch(
    `${TRANSACTIONS_PATH}/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data;
}

export async function deleteTransaction(id) {
  const response = await axiosClient.delete(
    `${TRANSACTIONS_PATH}/${encodeURIComponent(id)}`,
  );
  return response.data;
}
