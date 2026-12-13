# FinSight – AI-Powered Personal Finance Management

**FinSight** is a full-stack personal finance management application built using the MERN stack. It helps users track income and expenses, manage monthly budgets, monitor spending patterns, and understand their financial health through an interactive dashboard and an AI-powered conversational assistant.

The application combines traditional financial tracking with data-driven insights and Google Gemini AI to make financial information easier to understand.

<p align="center">

  **Live Application:** https://finsight-ai-dashboard.netlify.app

  **Backend API:** https://finsight-xl3n.onrender.com

  **GitHub Repository:** https://github.com/ShadaabIqbal/FinSight

</p>

---

## Table of Contents

1. Overview
2. Key Features
3. Application Modules
4. FinSight AI Assistant
5. Technology Stack
6. Application Architecture
7. Project Structure
8. Database Design
9. API Documentation
10. Financial Data Handling
11. Security and Data Handling
12. Getting Started
13. Environment Variables
14. Running the Application
15. Testing and Code Quality
16. Deployment
17. Current Limitations
18. Future Improvements

---

## 1. Overview

Managing personal finances involves more than recording income and expenses. Understanding spending habits, maintaining budgets, identifying unnecessary expenses, and making informed financial decisions are equally important.

FinSight addresses these requirements through a centralized financial dashboard.

The application provides:

- Transaction management for income and expenses.
- Monthly category-based budgeting.
- Spending analysis and financial summaries.
- Visual representations of financial activity.
- Monthly financial health insights.
- An AI assistant that answers questions using calculated financial data.

The application is built with a React frontend, Node.js and Express backend, and MongoDB database.

A separate synthetic demo dataset powers the public deployment, allowing visitors to explore the application's functionality without using personal financial records.

## 2. Key Features

### Financial Dashboard

The dashboard provides a consolidated overview of financial activity.

- Total income.
- Total expenses.
- Current financial balance.
- Monthly budget overview.
- Total allocated budget.
- Actual spending and remaining budget.
- Overall budget utilization.
- Category-wise spending progress.
- Recent transaction activity.

### Transaction Management

Manage income and expenses through a dedicated transaction management interface.

- Create income and expense transactions.
- View transaction history.
- Update existing transactions.
- Delete transactions.
- Search transactions by title, notes, or category.
- Filter by transaction type.
- Filter by category.
- Filter using date ranges.
- Server-side pagination.
- Loading, error, and empty states.

### Monthly Budget Management

Create and maintain budgets for individual spending categories.

- Create monthly category budgets.
- Update existing budgets.
- Delete budgets.
- Select different financial months.
- Compare actual spending against allocated budgets.
- Calculate remaining amounts.
- Identify overspending.
- Display category-wise utilization percentages.
- Prevent duplicate budgets for the same category and month.

### Financial Insights

The dashboard also calculates additional financial indicators.

- Monthly expense totals.
- Comparison with the previous month.
- Percentage change in expenses.
- Highest spending category.
- Category-wise spending distribution.
- Category-level budget insights.
- Daily safe-to-spend estimate for the current month.

### AI-Powered Financial Assistant

FinSight includes an interactive assistant powered by Google's Gemini API.

Users can ask questions about their financial activity and receive conversational responses based on the application's calculated financial context.

See the dedicated AI section below for its architecture and capabilities.

---

## 3. Application Modules

### Dashboard

The dashboard brings together transaction information, monthly budgets, and financial insights.

**Dashboard components include:**

- Income, expense, and balance summary cards.
- Monthly budget overview.
- Category budget progress indicators.
- Monthly financial insights.
- Category budget insights.
- Income versus expenses chart.
- Spending by category chart.
- Recent transactions.

### Transactions

The Transactions module provides a searchable and filterable transaction management interface.

It uses server-side pagination to retrieve records in manageable pages instead of loading the entire transaction history at once.

Supported operations:

| Operation | Description |
|---|---|
| Create | Add a new income or expense |
| Read | Retrieve transaction records |
| Update | Modify an existing transaction |
| Delete | Remove a transaction |
| Search | Search by title, notes, or category |
| Filter | Filter by type, category, and date range |
| Pagination | Navigate through transaction pages |

### Budgets

The Budgets module allows users to allocate monthly spending limits to different categories.

For every budget, the application calculates:

- Allocated amount.
- Actual spending.
- Remaining amount.
- Utilization percentage.
- Budget status.

Budget statuses:

| Utilization | Status |
|---|---|
| Below 75% | On track |
| 75% to below 90% | Warning |
| 90% to 100% | Critical |
| Above 100% | Overspent |

### AI Assistant

The AI Assistant provides a conversational interface for understanding financial activity.

Users can select a financial month, ask questions, and continue the conversation with follow-up questions.

---

## 4. FinSight AI Assistant

The AI Assistant is one of the main features of FinSight.

It uses the Google Gemini API to generate conversational responses based on financial information calculated by the backend.

### AI Capabilities

**Monthly Financial Summaries**

- Understand monthly income and expenses.
- Calculate savings and savings rate.
- Review overall financial performance.

**Spending Analysis**

- Identify high-spending categories.
- Explain category-wise expenses.
- Understand how spending is distributed.

**Budget Analysis**

- Review allocated and spent amounts.
- Identify categories exceeding their budgets.
- Understand remaining budget.
- Receive practical suggestions for managing spending.

**Monthly Comparisons**

- Compare current-month expenses with the previous month.
- Identify increases or decreases in spending.
- Understand percentage changes.

**Conversational Follow-ups**

- Maintain conversation history.
- Ask additional questions about previous responses.
- Explore different aspects of the selected financial month.

### How the AI Assistant Works

The AI assistant does not directly ask Gemini to calculate or retrieve the application's financial records.

Instead, the backend first prepares a structured financial context.

The process works as follows:

1. The user submits a message from the React application.
2. The frontend sends the message, selected month, and conversation history to the backend.
3. The AI controller validates the incoming request.
4. The financial context service retrieves the relevant synthetic transaction and budget records from MongoDB.
5. MongoDB aggregation and application logic calculate the financial summaries.
6. The financial context is formatted into readable monetary values.
7. The Gemini service sends the user's message and calculated financial context to the Gemini API.
8. Gemini generates a conversational response.
9. The backend returns the response to the frontend.
10. The assistant displays the response in the chat interface.

### Financial Context Provided to Gemini

The backend prepares the following information:

| Context | Information |
|---|---|
| Monthly Summary | Income, expenses, savings, savings rate, transaction count |
| Category Spending | Spending totals, percentages, transaction counts |
| Budget Analysis | Allocated amount, spent amount, remaining amount, utilization and status |
| Monthly Comparison | Current expenses, previous expenses and percentage change |
| Recent Transactions | Recent transaction titles, amounts, categories and dates |

### AI Architecture

The backend AI functionality is organized into separate components:

| Component | Responsibility |
|---|---|
| `aiRoutes.js` | Defines the AI chat endpoint |
| `aiController.js` | Validates requests and coordinates the AI workflow |
| `financialContextService.js` | Retrieves and calculates financial information |
| `formatFinancialContext.js` | Formats monetary values and financial context |
| `geminiService.js` | Communicates with the Google Gemini API |

### AI Reliability and Safety

The AI system is instructed to:

- Use the supplied financial context as its source of truth.
- Avoid inventing financial figures or transactions.
- Distinguish financial facts from recommendations.
- Use previous messages to understand follow-up questions.
- Display Indian currency using the ₹ symbol.
- Avoid claiming that it has modified financial records.
- Avoid presenting itself as a certified financial advisor.

---

## 5. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| Vite | Development server and build tooling |
| JavaScript | Application logic |
| React Router | Client-side routing |
| Axios | HTTP communication with backend APIs |
| Chart.js | Financial data visualizations |
| Lucide React | Icons |
| CSS | Application styling |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API development |
| Mongoose | MongoDB object modeling |
| dotenv | Environment configuration |
| CORS | Cross-origin request configuration |
| express-rate-limit | API rate limiting |
| Google GenAI SDK | Gemini API integration |

### Database and AI

- MongoDB Atlas
- Google Gemini API

## AI Development Experience – Code0

During the development of FinSight, I used the Code0 VS Code extension to assist with understanding the application structure, reviewing implementation decisions, debugging, and improving code quality.

The following are examples of development activities where Code0 assisted me:

### 1. Backend Code Review and Validation
- **Task:** Reviewed the Transaction model and CRUD API implementation.
- **How Code0 helped:** Identified potential issues involving transaction amount validation, missing ownership considerations, input validation, and database indexing.
- **Independent verification:** Reviewed the suggested changes, checked the Mongoose schema and controller logic, and tested the transaction API operations.
- **Outcome:** Improved transaction validation and strengthened the backend implementation.

### 2. API Debugging and Testing
- **Task:** Tested and debugged transaction management APIs.
- **How Code0 helped:** Assisted in identifying potential issues in API handling and backend implementation.
- **Independent verification:** Tested creating, retrieving, updating, and deleting transactions and checked the API responses.
- **Outcome:** Confirmed that the core transaction CRUD operations worked correctly.

### 3. Frontend Integration and Debugging
- **Task:** Integrated the React frontend with the Express backend.
- **How Code0 helped:** Assisted in understanding frontend-backend integration issues and identifying implementation problems.
- **Independent verification:** Ran the application locally, inspected browser and terminal errors, and verified that the frontend could communicate with the backend.
- **Outcome:** Successfully integrated the frontend with the backend APIs.

### 4. Application Review and Improvement
- **Task:** Reviewed the application implementation and its major workflows.
- **How Code0 helped:** Assisted with reviewing code quality, identifying potential improvements, and understanding implementation issues.
- **Independent verification:** Manually tested the Dashboard, Transactions, Budgets, and AI Assistant workflows.
- **Outcome:** Improved application reliability and verified the main user-facing features.

### 5. Deployment Verification
- **Task:** Prepared and verified the application for deployment.
- **How Code0 helped:** Used development assistance during debugging and preparation of the application.
- **Independent verification:** Verified the deployed frontend, backend API, database connectivity, and major application workflows.
- **Outcome:** Successfully deployed the application using Netlify and Render.

**Note:** Code0 was used as a development assistance tool. All suggested changes were reviewed and tested, and I take responsibility for understanding and validating the final implementation.

### Testing and Development

- Vitest
- ESLint
- npm
- Git
- GitHub

### Deployment

| Service | Responsibility |
|---|---|
| Netlify | Frontend hosting |
| Render | Backend hosting |
| MongoDB Atlas | Database hosting |

---

## 6. Application Architecture

FinSight follows a client-server architecture.

The React frontend communicates with the Express backend through REST APIs. The backend handles request validation, business logic, database operations, and AI integration.

**High-level application flow:**

```text
                 User
                  |
                  v
          React Application
          (Vite + React)
                  |
                  | Axios / HTTP
                  v
           Express Backend
             (Node.js)
                  |
          +-------+-------+
          |       |       |
          v       v       v
     Transaction Budget  AI
     Controller Controller Controller
          |       |       |
          v       v       v
       MongoDB  MongoDB  Financial
                          Context
                             |
                             v
                        Gemini API
                             |
                             v
                      AI Response
                             |
                             v
                      React Frontend
```

### Backend Organization

The backend separates responsibilities into:

- Routes: API endpoint definitions.
- Controllers: Request handling and response management.
- Models: MongoDB schemas.
- Services: Business logic and external integrations.
- Configuration: Database connections and application configuration.
- Utilities: Shared formatting and helper functions.

### Frontend Organization

The frontend follows a component-based structure.

- Pages represent application routes.
- Components contain reusable UI elements.
- Services handle backend API communication.
- Utilities contain reusable calculations and helper functions.
- Styles contain page-level and component-level CSS.

---

## 7. Project Structure

```text
FinSight/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │
│   │   ├── components/
│   │   │   ├── assistant/
│   │   │   ├── budgets/
│   │   │   ├── dashboard/
│   │   │   ├── layout/
│   │   │   └── transactions/
│   │   │
│   │   ├── config/
│   │   ├── pages/
│   │   ├── router/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   │
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── config/
│   │
│   ├── controllers/
│   │
│   ├── models/
│   │
│   ├── routes/
│   │
│   ├── scripts/
│   │
│   ├── services/
│   │
│   ├── utils/
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── docs/
│   └── screenshots/
│
└── README.md
```

---

## 8. Database Design

FinSight uses MongoDB Atlas with Mongoose for database operations.

The application includes transaction and budget models.

### Transaction

Transactions represent income and expense records.

The transaction data includes:

- Title.
- Category.
- Transaction type.
- Amount in paise.
- Transaction date.
- Optional notes.
- Timestamps.

### Budget

Budgets represent allocated spending limits for individual categories and months.

The budget data includes:

- Category.
- Allocated amount in paise.
- Financial month.
- Timestamps.

Spending and remaining amounts are calculated using the relevant expense transactions.

### Demo Database

The application also includes separate demo models and a dedicated demo database connection.

These models support the public demonstration environment and AI financial context.

The public deployment uses synthetic data so that visitors can explore the application's features without accessing personal financial records.

---

## 9. API Documentation

### Base URLs

**Local development**

```text
http://localhost:5000/api
```

**Production**

```text
https://finsight-xl3n.onrender.com/api
```

### Transaction Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/transactions` | Create a transaction |
| GET | `/transactions` | Retrieve transactions |
| PATCH | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |

The transaction listing endpoint supports:

- Pagination.
- Search.
- Transaction type filtering.
- Category filtering.
- Date range filtering.

Example:

```http
GET /api/transactions?page=1&limit=10&type=expense&category=food
```

### Budget Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/budgets` | Create a budget |
| GET | `/budgets?month=YYYY-MM` | Retrieve monthly budgets |
| GET | `/budgets/:id` | Retrieve a budget by ID |
| PATCH | `/budgets/:id` | Update a budget |
| DELETE | `/budgets/:id` | Delete a budget |

Example:

```http
GET /api/budgets?month=2026-12
```

Budget responses include calculated information such as:

- `spentPaise`
- `remainingPaise`
- `isOverspent`
- `progressPercent`

### AI Assistant Endpoint

| Method | Endpoint | Description |
|---|---|---|
| POST | `/ai/chat` | Generate an AI financial response |

Example request:

```json
{
  "message": "Summarize my expenses this month",
  "month": "2026-12",
  "history": []
}
```

The request accepts:

- `message`: User's question.
- `month`: Financial month in `YYYY-MM` format.
- `history`: Previous conversation messages.

The backend validates message length, month format, and conversation history before processing the request.

### Root Endpoint

```http
GET /
```

Returns a basic API health response.

---

## 10. Financial Data Handling

Financial calculations should avoid floating-point precision problems.

FinSight stores monetary amounts as integer paise rather than floating-point rupees.

For example:

| Rupees | Stored value |
|---|---:|
| ₹100 | 10000 |
| ₹1,500 | 150000 |
| ₹10,000 | 1000000 |

The frontend converts rupees into paise before submitting monetary values to the backend.

The backend performs financial calculations using integer paise and converts values for display where necessary.

### Budget Calculations

Remaining budget:

```text
Remaining Budget = Allocated Budget - Actual Spending
```

Budget utilization:

```text
Utilization (%) = (Actual Spending / Allocated Budget) × 100
```

Savings:

```text
Savings = Total Income - Total Expenses
```

Savings rate:

```text
Savings Rate (%) = (Savings / Total Income) × 100
```

---

## 11. Security and Data Handling

FinSight includes several basic application security measures.

- Environment variables are used for sensitive configuration.
- Real `.env` files are excluded from version control.
- CORS restricts browser access to configured frontend origins.
- General API rate limiting helps control excessive requests.
- AI endpoints use a stricter request limit.
- Backend request validation checks incoming data.
- AI financial context is sourced from the dedicated synthetic demo models in the public deployment.

### Important Privacy Notice

The deployed application is a demonstration project.

Authentication and user-specific data isolation are not implemented. Public visitors use shared synthetic demo records.

Do not enter real bank information, personal transaction details, passwords, or other sensitive financial information.

---

## 12. Getting Started

### Prerequisites

Install the following:

- Node.js
- npm
- Git
- MongoDB Atlas account or another MongoDB instance
- Google Gemini API key

### Clone the Repository

```bash
git clone https://github.com/ShadaabIqbal/FinSight.git

cd FinSight
```

### Install Backend Dependencies

```bash
cd server

npm install
```

### Install Frontend Dependencies

```bash
cd ../client

npm install
```

---

## 13. Environment Variables

The project uses separate environment configurations for the frontend and backend.

### Backend Environment

Create a `.env` file inside the `server` directory.

Copy the example:

**Windows**

```bash
cd server

copy .env.example .env
```

**macOS/Linux**

```bash
cd server

cp .env.example .env
```

Configure the following variables:

```dotenv
PORT=5000

MONGODB_URI=your_mongodb_connection_string

MONGODB_DEMO_URI=your_demo_mongodb_connection_string

GEMINI_API_KEY=your_gemini_api_key

GEMINI_MODEL=gemini-3.5-flash-lite

CLIENT_URL=https://your-frontend-domain
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Backend server port. Defaults to 5000. |
| `MONGODB_URI` | Yes | Primary MongoDB connection string. |
| `MONGODB_DEMO_URI` | Yes | MongoDB connection string for synthetic demo data. |
| `GEMINI_API_KEY` | Yes | Google Gemini API key. |
| `GEMINI_MODEL` | No | Gemini model identifier. |
| `CLIENT_URL` | Yes for deployment | Deployed frontend origin permitted by CORS. |

### Frontend Environment

Create a `.env` file inside the `client` directory.

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

For production:

```dotenv
VITE_API_BASE_URL=https://finsight-xl3n.onrender.com/api
```

Restart the frontend development server after changing environment variables.

**Never commit actual API keys, database credentials, or `.env` files to GitHub.**

---

## 14. Running the Application

The frontend and backend run independently.

### Start the Backend

Open a terminal:

```bash
cd server

npm run dev
```

The backend normally runs at:

```text
http://localhost:5000
```

### Start the Frontend

Open another terminal:

```bash
cd client

npm run dev
```

The frontend normally runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

---

## 15. Testing and Code Quality

### Frontend Tests

FinSight uses Vitest for automated frontend utility tests.

Run:

```bash
cd client

npm run test
```

### ESLint

Run:

```bash
npm run lint
```

### Production Build

Run:

```bash
npm run build
```

### Backend Verification

Backend functionality has been manually verified through local API requests and database operations.

Verified areas include:

- Transaction CRUD operations.
- Budget CRUD operations.
- Input validation.
- Database connectivity.
- Monthly financial calculations.
- AI assistant requests and conversational follow-ups.
- Synthetic demo data retrieval.

---

## 16. Deployment

FinSight is deployed using Netlify, Render, and MongoDB Atlas.

### Frontend – Netlify

The React/Vite frontend is deployed on Netlify.

Live URL:

https://finsight-ai-dashboard.netlify.app

Configure the frontend environment variable:

```dotenv
VITE_API_BASE_URL=https://finsight-xl3n.onrender.com/api
```

Build command:

```bash
npm run build
```

Publish directory:

```text
dist
```

The frontend must use the production backend URL rather than the local development URL.

### Backend – Render

The Node.js and Express backend is deployed as a Render Web Service.

Live URL:

https://finsight-xl3n.onrender.com

The backend uses the `server` directory as its service root directory.

Typical configuration:

| Setting | Value |
|---|---|
| Runtime | Node |
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Configure the required environment variables in the Render service dashboard.

### Database – MongoDB Atlas

MongoDB Atlas hosts the application's database.

The backend uses environment variables to establish its database connections.

For the public demo deployment, configure the database connections to use the intended synthetic demo dataset so that public transaction, budget, and AI operations do not expose personal financial records.

---

## 17. Current Limitations

- Authentication and authorization are not implemented.
- Transactions and budgets are not isolated by individual user accounts.
- The public application uses shared synthetic demo data.
- The AI assistant depends on Google Gemini API availability and usage limits.
- The backend does not yet have a dedicated automated test suite.
- Budget date calculations currently use UTC month boundaries.
- AI-generated suggestions should be treated as informational rather than professional financial advice.

---

## 18. Future Improvements

Potential improvements include:

- User authentication and authorization.
- User-specific transaction and budget isolation.
- Improved financial reports and analytics.
- Budget notifications and spending alerts.
- Automated backend integration tests.
- Improved AI conversation context and month detection.
- Exporting financial reports.
- Improved performance through frontend code splitting and backend optimization.

---

## Project Status

FinSight is a deployed MERN application featuring:

- Transaction management.
- Monthly budget management.
- Interactive financial dashboards.
- Category-wise spending analysis.
- Monthly financial insights.
- Gemini-powered conversational AI.
- Separate synthetic demo data for public usage.

The project is being developed incrementally, with further improvements planned.

---

**Built with React, Node.js, Express, MongoDB, and Google Gemini.**
