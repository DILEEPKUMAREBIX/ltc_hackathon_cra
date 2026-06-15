# Customer Risk Assessment (CRA)

A hackathon demo application for bank colleagues to capture customer KYC details
(country, individual type, product/portfolio, occupation, red flags, PEP, sanction status, etc.)
and automatically calculate a **Customer Risk Score** and **Risk Level** (Low / Medium / High).

Built to support an **autonomous agentic AI testing pipeline**:
- **Agent 1**: reads this UI + backend + test repos to build context
- **Agent 2**: writes new test scenarios for a feature change
- **Agent 3**: writes automation test cases (API + UI/Playwright)
- **Agent 4**: executes tests and prepares a report

---

## 1. Project Structure

```
customer-risk-assessment/
├── backend/                  # FastAPI + SQLite backend
│   ├── app/
│   │   ├── main.py           # API routes (CRUD + risk reference)
│   │   ├── models.py         # SQLAlchemy ORM model (Customer)
│   │   ├── schemas.py        # Pydantic request/response schemas
│   │   ├── crud.py            # DB operations + risk calculation hook
│   │   ├── risk_engine.py     # Core risk scoring logic
│   │   └── database.py        # SQLite engine/session setup
│   ├── tests/
│   │   ├── conftest.py            # Pytest fixtures (isolated test DB)
│   │   ├── test_customers_api.py  # API CRUD test cases
│   │   └── test_risk_engine.py    # Risk scoring unit tests
│   └── requirements.txt
│
└── frontend/                 # React (Vite) frontend
    ├── src/
    │   ├── App.jsx              # Main page: form + records table
    │   ├── index.css            # Styling
    │   ├── api/client.js        # Axios API client
    │   └── components/
    │       ├── CustomerForm.jsx  # Create/Update KYC form
    │       └── CustomerTable.jsx # CRA records table with scores
    ├── tests-e2e/
    │   └── cra.spec.js          # Playwright UI test cases
    ├── playwright.config.js
    └── package.json
```

---

## 2. Prerequisites

- Python 3.10+
- Node.js 18+
- npm

---

## 3. Backend Setup (FastAPI + SQLite)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Run the API server
uvicorn app.main:app --reload --port 8000
```

The backend will:
- Auto-create a local SQLite database file `cra.db` on first run
- Expose REST APIs at `http://localhost:8000/api`
- Expose interactive Swagger docs at `http://localhost:8000/docs`

### Key Endpoints

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|---------------------------------------|
| GET    | `/api/customers`             | List all CRA records with scores      |
| GET    | `/api/customers/{id}`        | Get a single customer record          |
| POST   | `/api/customers`              | Create a customer (calculates risk)   |
| PUT    | `/api/customers/{id}`        | Update a customer (recalculates risk) |
| DELETE | `/api/customers/{id}`        | Delete a customer record              |
| GET    | `/api/risk-reference`        | Risk dictionaries used by the UI      |

---

## 4. Frontend Setup (React + Vite)

```bash
cd frontend
npm install

# (Optional) configure API base URL
cp .env.example .env

# Run the dev server
npm run dev
```

Open the app at `http://localhost:5173`.

Make sure the backend is running on `http://localhost:8000` first
(or update `VITE_API_BASE_URL` in `.env` to point elsewhere).

---

## 5. Using the App

1. Fill in the **New Customer KYC** form:
   - Customer Name, Country, Individual Type, Product/Portfolio, Occupation
   - Annual Income
   - Red Flags / PEP / Sanction checkboxes
2. Click **Submit** — this calls `POST /api/customers`, which calculates and stores
   the **Risk Score** (0–100) and **Risk Level** (Low / Medium / High).
3. The **All CRA Records** table loads automatically on page load (`GET /api/customers`)
   and shows every record with its risk score and color-coded risk level badge.
4. Click **Edit** on any row to load it into the form, modify fields, and click
   **Update Customer** (`PUT /api/customers/{id}`) — risk is recalculated.
5. Click **Delete** to remove a record (`DELETE /api/customers/{id}`).

---

## 6. Risk Scoring Logic (Summary)

The score is additive (capped at 100):

| Factor                          | Points                                    |
|----------------------------------|--------------------------------------------|
| Individual Type                  | Individual +5, Corporate +10, Trust +15, Non-Profit +12 |
| Country                           | High-risk +30, Medium-risk +15             |
| Product/Portfolio                 | High-risk +20, Medium-risk +10             |
| Occupation                        | High-risk +20, Medium-risk +10             |
| Red Flags                         | +30                                          |
| PEP                                | +25                                          |
| Sanction Match                    | +50 (and forces **High** risk regardless of total) |
| Annual Income ≥ ₹1Cr               | +5                                           |
| Annual Income ≥ ₹10Cr              | +10                                          |

**Risk Level bands:**
- `score >= 60` → **High**
- `30 <= score < 60` → **Medium**
- `score < 30` → **Low**

See `backend/app/risk_engine.py` for the exact lists of high/medium-risk
countries, products, and occupations, and to add new factors.

---

## 7. Running Tests

### 7.1 API Test Cases (Pytest)

```bash
cd backend
source venv/bin/activate
pytest tests/ -v
```

Covers:
- Full CRUD lifecycle (create, read, update, delete) — success and not-found cases
- Validation errors (missing required fields)
- Risk engine unit tests (low/medium/high bands, sanction override, score capping)
- `/api/risk-reference` endpoint

### 7.2 UI Test Cases (Playwright)

```bash
cd frontend
npm install
npx playwright install        # installs browser binaries (first time only)

# Ensure backend is running at http://localhost:8000
# Playwright will auto-start the frontend dev server

npx playwright test
```

To view the HTML report after a run:
```bash
npx playwright show-report
```

Covers:
- Page load and CRA records listing
- Create customer (Low risk scenario)
- Create customer (High risk + sanction scenario)
- Update customer and risk recalculation
- Cancel edit flow
- Delete customer
- Form validation for required fields

---

## 8. Notes for the Agentic Testing Pipeline

- All interactive UI elements use stable `data-testid` attributes
  (e.g. `input-customer_name`, `select-country`, `btn-submit`, `customer-row-{id}`,
  `risk-score-{id}`, `risk-level-{id}`) to make automation resilient to UI changes.
- The risk scoring rules are centralized in `backend/app/risk_engine.py`,
  making it a clear target for "add a new feature" tasks (e.g., adding a new
  high-risk country, a new product category, or a new KYC field).
- API and UI test suites are independent and can run in isolation
  (API tests use an isolated SQLite test DB; Playwright tests run against
  a live backend + frontend instance).
