# FinSight

**FinSight** is a personal finance management application built with the MERN stack. It helps users track income and expenses, manage monthly budgets, monitor spending by category, and understand their financial activity through an interactive dashboard.

## Features

### 1. Dashboard

- Overview of total income, expenses, and balance.
- Income versus expenses visualization.
- Spending breakdown by category.
- Recent transaction activity.
- Monthly budget overview.
- Total allocated budget, actual spending, and remaining budget.
- Overall budget utilization percentage.
- Category-wise budget progress indicators.
- Budget status indicators for categories approaching or exceeding their limits.
- Month selection to view budget information for different months.
- Independent budget loading and error handling so budget API failures do not prevent the existing transaction dashboard from displaying.

### 2. Transaction Management

- Create income and expense transactions.
- View transaction history.
- Edit existing transactions.
- Delete transactions.
- Search transactions.
- Filter by transaction type and category.
- Filter using date ranges.
- Paginated transaction listing.
- Loading, error, and empty states.

### 3. Budget Management

- Create monthly budgets by category.
- Edit existing budgets.
- Delete budgets.
- View budgets for a selected month.
- Track actual spending against allocated amounts.
- Calculate remaining budget.
- Identify overspending.
- Display category-wise progress percentages.
- Prevent duplicate budgets for the same category and month.

### 4. Backend API

- RESTful APIs built with Express.
- Input validation and safe error handling.
- MongoDB database integration through Mongoose.
- Transaction and budget CRUD operations.
- Server-side budget spending calculations using transaction data.

## Technology Stack

### Frontend

- React 19
- Vite
- JavaScript and JSX
- React Router
- Axios
- Chart.js
- Lucide React
- CSS

### Backend

- Node.js
- Express 5
- Mongoose
- dotenv
- CORS

### Database

- MongoDB Atlas

### Testing and Development

- Vitest
- ESLint
- Git and GitHub

## Project Structure


```text
FinSight/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── budgets/
│   │   │   └── dashboard/
│   │   ├── config/
│   │   ├── pages/
│   │   ├── router/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   │       ├── budgetForm.js
│   │       ├── dashboardBudgets.js
│   │       ├── dashboardBudgets.test.js
│   │       ├── dashboardData.js
│   │       └── transactionForm.js
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   │   ├── Budget.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── budgetRoutes.js
│   │   └── transactionRoutes.js
│   ├── services/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB Atlas account or another MongoDB instance
- Git

## Installation

Clone the repository:

```bash
git clone https://github.com/ShadaabIqbal/FinSight.git
cd FinSight
```

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

## Environment Variables

Create a `.env` file inside the `server` directory.

Copy the example file:

**Windows:**

```bash
cd server
copy .env.example .env
```

**macOS/Linux:**

```bash
cd server
cp .env.example .env
```

Configure the following variables:

```dotenv
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Backend server port. Defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |

Never commit real credentials or your `.env` file to GitHub.

## Running the Application

The frontend and backend run in separate terminals.

### Start the Backend

```bash
cd server
npm run dev
```

The backend normally runs at:

```text
http://localhost:5000
```

### Start the Frontend

```bash
cd client
npm run dev
```

Open the Vite development URL, normally:

```text
http://localhost:5173
```

## API Documentation

All API endpoints use the following base URL:

```text
http://localhost:5000/api
```

### Transaction APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/transactions` | Create a transaction |
| GET | `/transactions` | Retrieve transactions |
| PATCH | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |

The transaction listing API supports pagination, filtering, date ranges, and search.

Example:

```http
GET /api/transactions?page=1&limit=10&type=expense&category=food
```

### Budget APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/budgets` | Create a budget |
| GET | `/budgets?month=YYYY-MM` | Retrieve budgets for a month |
| GET | `/budgets/:id` | Retrieve a budget by ID |
| PATCH | `/budgets/:id` | Update a budget |
| DELETE | `/budgets/:id` | Delete a budget |

Example:

```http
GET /api/budgets?month=2026-12
```

Budget responses include calculated spending information:

- `spentPaise`
- `remainingPaise`
- `isOverspent`
- `progressPercent`

These values are calculated using the relevant expense transactions for the budget category and month.

## Financial Data Handling

FinSight stores monetary amounts as integer paise rather than floating-point rupees.

For example:

| Rupees | Stored value |
|---|---:|
| ₹100 | 10000 |
| ₹1,500 | 150000 |
| ₹10,000 | 1000000 |

This approach avoids common floating-point precision issues when performing financial calculations.

Budget spending and remaining amounts are derived from transaction data rather than stored as independently editable totals.

## Budget Status

The dashboard uses budget utilization percentages to communicate spending progress.

| Utilization | Status |
|---|---|
| Below 75% | On track |
| 75% to below 90% | Warning |
| 90% to 100% | Critical |
| Above 100% | Overspent |

## Testing

### Frontend

Run the automated utility tests:

```bash
cd client
npm run test
```

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

### Backend

Backend APIs have been verified through controller-level and HTTP requests, including CRUD operations, validation, duplicate-budget handling, and error responses.

You can also test the endpoints using Postman or another REST client.

## Current Limitations

- Authentication and authorization are not implemented.
- Transactions and budgets are not isolated by individual user accounts.
- The application currently uses a single configured MongoDB database.
- The backend does not yet have a dedicated automated test suite.
- Budget calculations currently use UTC month boundaries.

## Future Improvements

Potential improvements include:

- User authentication and account management.
- User-specific transaction and budget data.
- Spending insights and financial reports.
- Budget notifications and alerts.
- Additional automated backend integration tests.
- Improved deployment and production configuration.

## Application Screenshots

### Dashboard
![FinSight Dashboard](docs/screenshots/dashboard.png)

### Budget Management
![FinSight Budgets](docs/screenshots/budgets.png)

### Transaction Management
![FinSight Transactions](docs/screenshots/transactions.png)

## Project Status

FinSight is being developed incrementally, with transaction management, monthly budget management, and dashboard budget integration implemented.

More features and improvements will be added as development progresses.