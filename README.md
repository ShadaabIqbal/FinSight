# FinSight

FinSight is a personal finance management application built with the MERN stack. Its purpose is to help users track income, expenses, transaction categories, and financial activity.

The project currently includes a React/Vite frontend scaffold and a working Node.js/Express transaction API backed by MongoDB through Mongoose. The API supports creating, retrieving, partially updating, deleting, filtering, searching, and paginating financial transactions.

> **Current scope:** Authentication, JWT, user accounts, user-owned transaction isolation, and a completed transaction-management frontend are not implemented yet. Do not assume those features exist.

## Implemented features

### Transaction API

- Create income and expense transactions.
- Amounts are stored as `amountPaise`, a positive safe integer number of paise.
- Reject zero, negative, fractional, and unsafe-integer amounts.
- Categories are trimmed and stored in lowercase.
- Request bodies are allow-listed to `title`, `type`, `amountPaise`, `category`, `date`, and `notes`.
- Unexpected fields such as `_id`, `createdAt`, `updatedAt`, `__v`, and arbitrary properties are ignored by create/update handlers.
- Retrieve transactions sorted by date in descending order.
- Pagination with `page` and `limit`.
- Filtering by `type`, `category`, and date range.
- Case-insensitive literal-text search across title, notes, and category.
- Partial updates through `PATCH /api/transactions/:id`.
- Delete transactions by ID.
- ObjectId validation before update and delete.
- Safe HTTP error responses without internal database details exposed to clients.

### Database

- MongoDB indexes:
  - `idx_date`: `{ date: -1 }`
  - `idx_type_date_compound`: `{ type: 1, date: -1 }`

### Frontend

- React frontend created with Vite.
- The current `client/src/App.jsx` is still the default Vite/React starter interface.
- The API is available for a future transaction-management UI, but a completed FinSight frontend screen is not currently implemented.

## Technology stack

### Frontend

- React 19
- Vite 8
- JavaScript/JSX
- Dependencies declared in `client/package.json` include Axios, Chart.js, `lucide-react`, React Router, and related packages.

### Backend

- Node.js
- Express 5
- Mongoose 9
- dotenv
- CORS

### Database

- MongoDB Atlas, accessed through Mongoose

## Project structure

```text
FinSight/
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   └── transactionController.js
    ├── models/
    │   └── Transaction.js
    └── routes/
        └── transactionRoutes.js
```

The `client/dist/` folder produced by Vite builds is ignored by Git.

## Prerequisites

Install:

- Node.js and npm
- A MongoDB Atlas cluster, or another MongoDB connection URI you control

## Installation

Clone or open the project, then install dependencies separately for the backend and frontend.

### Backend

```bash
cd server
npm install
```

### Frontend

```bash
cd client
npm install
```

## Environment variables

The backend reads variables from `server/.env`. Create that file from the example structure without copying any real credentials into documentation or source control:

```bash
cd server
copy .env.example .env
```

On macOS/Linux:

```bash
cd server
cp .env.example .env
```

Then edit `server/.env` and replace the values with your own local configuration:

```dotenv
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
```

Variables:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Backend port. Defaults to `5000` in `server/server.js`. |
| `MONGODB_URI` | Yes | MongoDB connection string read by `server/config/db.js`. |

> Never commit `server/.env` or publish a real MongoDB username, password, or complete connection string.

## Running locally

### Backend

From `server/`:

```bash
npm start
```

Or use the development command declared in `server/package.json`:

```bash
npm run dev
```

`npm start` runs `node server.js`. `npm run dev` runs `nodemon server.js`.

The API base URL is:

```text
http://localhost:5000
```

Transaction endpoints are mounted at:

```text
http://localhost:5000/api/transactions
```

### Frontend

From `client/`:

```bash
npm run dev
```

The command runs Vite. Open the local URL printed by Vite, normally `http://localhost:5173`.

Other frontend scripts declared in `client/package.json`:

```bash
npm run build
npm run preview
npm run lint
```

## API documentation

### Transaction fields

| Field | Type | Required for create | Validation |
| --- | --- | --- | --- |
| `title` | string | Yes | Trimmed; maximum 100 characters. |
| `type` | string | Yes | Must be `income` or `expense`. |
| `amountPaise` | integer | Yes | Positive safe integer only. |
| `category` | string | Yes | Trimmed and stored in lowercase. |
| `date` | ISO date/date-time string or compatible date value | No | Defaults to `Date.now` in the Mongoose schema. |
| `notes` | string | No | Trimmed; maximum 500 characters. |

MongoDB-managed fields returned by the API include `_id`, `createdAt`, and `updatedAt`. Clients cannot set those fields through create/update request bodies because the controller allow-lists request fields.

### POST /api/transactions

Creates a transaction.

Example request:

```http
POST /api/transactions
Content-Type: application/json

{
  "title": "Salary",
  "type": "income",
  "amountPaise": 500000,
  "category": "Salary",
  "date": "2024-01-01T00:00:00.000Z",
  "notes": "January salary"
}
```

Example success response (`201 Created`):

```json
{
  "success": true,
  "message": "Transaction created successfully",
  "data": {
    "_id": "665f00000000000000000001",
    "title": "Salary",
    "type": "income",
    "amountPaise": 500000,
    "category": "salary",
    "date": "2024-01-01T00:00:00.000Z",
    "notes": "January salary",
    "createdAt": "2024-01-01T00:05:00.000Z",
    "updatedAt": "2024-01-01T00:05:00.000Z",
    "__v": 0
  }
}
```

### GET /api/transactions

Returns transactions sorted by `date` descending, with pagination and optional filtering/searching.

Example request:

```http
GET /api/transactions?page=1&limit=10&type=expense&category=food&startDate=2024-01-01&endDate=2024-01-31&search=groceries
```

Example success response (`200 OK`):

```json
{
  "success": true,
  "count": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "data": [
    {
      "_id": "665f00000000000000000002",
      "title": "Groceries",
      "type": "expense",
      "amountPaise": 1234,
      "category": "food",
      "date": "2024-01-15T12:00:00.000Z",
      "notes": "Weekly groceries",
      "createdAt": "2024-01-15T12:05:00.000Z",
      "updatedAt": "2024-01-15T12:05:00.000Z",
      "__v": 0
    }
  ]
}
```

`count` is the total number of records matching the filters before pagination. `data` contains only the current page.

### PATCH /api/transactions/:id

Partially updates a transaction. Only supplied allow-listed fields are changed; omitted fields remain unchanged.

Example request:

```http
PATCH /api/transactions/665f00000000000000000002
Content-Type: application/json

{
  "amountPaise": 1500,
  "category": "Groceries"
}
```

Example success response (`200 OK`):

```json
{
  "success": true,
  "message": "Transaction updated successfully",
  "data": {
    "_id": "665f00000000000000000002",
    "title": "Groceries",
    "type": "expense",
    "amountPaise": 1500,
    "category": "groceries",
    "date": "2024-01-15T12:00:00.000Z",
    "notes": "Weekly groceries",
    "createdAt": "2024-01-15T12:05:00.000Z",
    "updatedAt": "2024-01-15T12:10:00.000Z",
    "__v": 0
  }
}
```

### DELETE /api/transactions/:id

Deletes a transaction by ID.

Example request:

```http
DELETE /api/transactions/665f00000000000000000002
```

Example success response (`200 OK`):

```json
{
  "success": true,
  "message": "Transaction deleted successfully"
}
```

## Breaking change: PUT replaced by PATCH

The partial-update endpoint changed from:

```text
PUT /api/transactions/:id
```

to:

```text
PATCH /api/transactions/:id
```

PUT is not retained as an alias. Clients must update their code to use `PATCH` for partial transaction updates.

## Pagination and filtering

`GET /api/transactions` supports these query parameters:

| Parameter | Default | Rules |
| --- | --- | --- |
| `page` | `1` | Positive integer. |
| `limit` | `10` | Positive integer; maximum `100`. |
| `type` | none | Must be `income` or `expense`. |
| `category` | none | Trimmed and lowercased before matching stored categories. |
| `startDate` | none | Valid calendar date or date-time. |
| `endDate` | none | Valid calendar date or date-time. |
| `search` | none | Case-insensitive literal-text search. |

### Date behavior

- Impossible calendar dates such as `2026-02-31` are rejected.
- A date-only `endDate` includes the whole day by using an exclusive boundary at the next day’s midnight.
- Example: `endDate=2024-01-31` includes transactions before `2024-02-01T00:00:00.000Z`.
- A full ISO date-time `endDate` is inclusive at that exact timestamp.
- Identical full ISO start and end timestamps are accepted.
- A date-only end boundary is exclusive, so a start at or after the next-day boundary is rejected.

### Search behavior

Search applies to `title`, `notes`, and `category`. User input is escaped before it is used in a regular expression, so characters such as `.` and `*` are treated literally rather than as regex operators.

## HTTP error responses

Error responses use this structure:

```json
{
  "success": false,
  "message": "Human-readable error message"
}
```

| Status | Meaning | Examples |
| --- | --- | --- |
| `400 Bad Request` | Invalid client input or Mongoose validation/casting failure. | Invalid amount, invalid transaction field value, non-object request body, invalid pagination, invalid type filter, invalid date, invalid category. |
| `404 Not Found` | The transaction ID is malformed or no transaction exists for a valid ID. | `PATCH /api/transactions/not-an-id`, deleting a valid but nonexistent ObjectId. |
| `500 Internal Server Error` | Unexpected server or database failure. | Database connection failure or another unhandled server-side error. |

Example `400` response:

```json
{
  "success": false,
  "message": "Invalid transaction data"
}
```

Example `404` response:

```json
{
  "success": false,
  "message": "Transaction not found"
}
```

Example `500` response:

```json
{
  "success": false,
  "message": "Internal server error"
}
```

Create/update validation failures return a generic client-facing message rather than raw Mongoose or MongoDB internals. Unexpected errors are logged on the server.

## Manual verification

There is currently no automated test suite in the project. Verify manually with a REST client such as Postman, Insomnia, the VS Code REST Client, or `curl`.

### 1. Start the backend

```bash
cd server
npm install
npm start
```

Use `npm run dev` instead if you want Nodemon to restart the server after file changes.

### 2. Create a valid transaction

```bash
curl -i -X POST http://localhost:5000/api/transactions \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Salary\",\"type\":\"income\",\"amountPaise\":500000,\"category\":\"Salary\",\"date\":\"2024-01-01T00:00:00.000Z\"}"
```

Expected: `201`, `success: true`, and category stored as `salary`.

Save the returned `_id` for update/delete checks.

### 3. Reject invalid amounts

Repeat creation with each amount below and expect `400`:

```json
{ "title": "Zero", "type": "income", "amountPaise": 0, "category": "test" }
```

```json
{ "title": "Negative", "type": "income", "amountPaise": -100, "category": "test" }
```

```json
{ "title": "Fractional", "type": "income", "amountPaise": 12.5, "category": "test" }
```

### 4. Verify unexpected fields are ignored

Add fields such as `_id`, `createdAt`, `updatedAt`, `__v`, `junk`, or `isAdmin` to a valid create request. Expected: `201`, and the returned/stored document does not use the forged managed fields or store arbitrary fields.

### 5. Retrieve, paginate, and filter

```bash
curl "http://localhost:5000/api/transactions?page=1&limit=2"
curl "http://localhost:5000/api/transactions?type=expense&category=food"
curl "http://localhost:5000/api/transactions?startDate=2024-01-01&endDate=2024-01-31"
curl "http://localhost:5000/api/transactions?search=salary"
```

Expected:

- `200 OK`
- records sorted by date descending
- `count` equals total matching records before pagination
- `page`, `limit`, and `totalPages` are present
- `data` contains only the requested page

### 6. Partially update with PATCH

Replace the placeholder ID with a real returned `_id`:

```bash
curl -i -X PATCH http://localhost:5000/api/transactions/<TRANSACTION_ID> \
  -H "Content-Type: application/json" \
  -d "{\"amountPaise\":600000}"
```

Expected: `200`, updated amount, and other fields unchanged.

Also verify that `PUT /api/transactions/<TRANSACTION_ID>` no longer performs an update.

### 7. Test invalid and nonexistent IDs

```bash
curl -i -X PATCH http://localhost:5000/api/transactions/not-an-id \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Updated\"}"
```

Expected: `404`.

Use a syntactically valid ObjectId that does not exist and repeat PATCH or DELETE. Expected: `404`.

### 8. Delete a test transaction

```bash
curl -i -X DELETE http://localhost:5000/api/transactions/<TRANSACTION_ID>
```

Expected: `200`. Repeating the delete should return `404`.

### 9. Syntax checks

```bash
node --check server/models/Transaction.js
node --check server/controllers/transactionController.js
node --check server/routes/transactionRoutes.js
node --check server/server.js
```

## Current limitations

- No authentication or authorization.
- No user ownership or per-user transaction isolation.
- No automated test suite.
- The frontend is still the Vite/React starter screen; it is not yet connected to the transaction API.
- There is no standalone `GET /api/transactions/:id` endpoint; use the filtered, paginated `GET /api/transactions` endpoint.
