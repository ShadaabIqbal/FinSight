import { useMemo } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  Tooltip,
);

const CATEGORY_COLORS = [
  "#10233f",
  "#2f9e77",
  "#7ee0b8",
  "#f2b84b",
  "#e46a6a",
  "#6ea8fe",
  "#9b7ede",
  "#f08a4b",
];

function IncomeExpenseChart({ totals }) {
  const data = useMemo(
    () => ({
      labels: ["Income", "Expenses"],
      datasets: [
        {
          label: "Amount (₹)",
          data: [totals.totalIncomePaise / 100, totals.totalExpensesPaise / 100],
          backgroundColor: ["#2f9e77", "#e46a6a"],
          borderRadius: 10,
          maxBarThickness: 72,
        },
      ],
    }),
    [totals],
  );

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` ₹${Number(context.parsed.y).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `₹${Number(value).toLocaleString("en-IN")}`,
        },
      },
    },
  };

  return (
    <section className="dashboard-card chart-card" aria-labelledby="income-expense-title">
      <div className="card-heading">
        <h2 id="income-expense-title">Income vs Expenses</h2>
        <p>All fetched transactions</p>
      </div>
      <div className="chart-frame">
        <Bar data={data} options={options} />
      </div>
    </section>
  );
}

function SpendingByCategoryChart({ spendingByCategory }) {
  const data = useMemo(
    () => ({
      labels: spendingByCategory.map((item) => item.category),
      datasets: [
        {
          label: "Spending (₹)",
          data: spendingByCategory.map((item) => item.amountPaise / 100),
          backgroundColor: spendingByCategory.map(
            (_, index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length],
          ),
          borderColor: "#ffffff",
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    }),
    [spendingByCategory],
  );

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "58%",
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 12, usePointStyle: true },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const item = spendingByCategory[context.dataIndex];
            return item
              ? ` ₹${(item.amountPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
              : "";
          },
        },
      },
    },
  };

  return (
    <section className="dashboard-card chart-card" aria-labelledby="spending-category-title">
      <div className="card-heading">
        <h2 id="spending-category-title">Spending by Category</h2>
        <p>Expenses only</p>
      </div>
      {spendingByCategory.length === 0 ? (
        <div className="chart-empty-state">
          <p>No expense categories yet.</p>
          <span>Categories will appear after you add an expense.</span>
        </div>
      ) : (
        <div className="chart-frame">
          <Doughnut data={data} options={options} />
        </div>
      )}
    </section>
  );
}

function DashboardCharts({ totals, spendingByCategory }) {
  return (
    <div className="charts-grid">
      <IncomeExpenseChart totals={totals} />
      <SpendingByCategoryChart spendingByCategory={spendingByCategory} />
    </div>
  );
}

export default DashboardCharts;
