# Recall — Spaced Repetition Interview Prep

## What is this project?

Recall is a small MERN stack app I built to solve a problem I face myself while preparing for interviews: I save lots of interview questions, but I end up revising them randomly and forget the older ones.

In Recall, you add a question and answer as a card. The app calculates when you should see that card again based on how well you remember it. When you open the review page, it only shows cards that are due today.

## Features & Functionality

- User registration and login using JWT authentication
- Passwords hashed with bcrypt before storing in MongoDB
- Add interview prep cards with question, answer, and topic (`DSA`, `OS`, `DBMS`, `HR`, `Other`)
- View all cards, filter by topic, and delete cards
- Dashboard showing cards due today and total cards
- Review page showing only due cards (`dueDate <= now`)
- Rate each card as **Again**, **Hard**, **Good**, or **Easy**
- Spaced repetition scheduling updates `ease`, `intervalDays`, `dueDate`, `reps`, and `lapses`
- Server-side validation with `express-validator` (`422` on invalid input)
- Centralized error handling with consistent JSON responses
- User-scoped data access so users cannot see or edit each other's cards
- Seed script with demo user and sample cards
- Automated tests for auth, card APIs, user isolation, and scheduling boundaries

## How the Scheduling Works

Each card stores:
- `ease`: default `2.5`, clamped between `1.3` and `2.5`
- `intervalDays`: default `0`
- `dueDate`: default now
- `reps`, `lapses`

When you rate a card:

| Rating | New interval | Ease change |
| --- | --- | --- |
| **Again** | 1 day | `-0.20` (min 1.3), `lapses + 1` |
| **Hard** | `interval × 1.2` | `-0.15` (min 1.3) |
| **Good** | `interval × ease` | no change |
| **Easy** | `interval × ease × 1.3` | `+0.15` (max 2.5) |

Then `dueDate = now + intervalDays`.

The review queue is simply cards where `dueDate <= now`.

## Technologies Used

- MongoDB Atlas with Mongoose
- Express.js
- React.js (Vite)
- Node.js
- JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv`
- Jest and Supertest for tests
- Code0 (CodeZero AI IDE) VS Code extension with free OpenRouter models

## Application Architecture

```text
recall/
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/User.js
│   │   ├── models/Card.js
│   │   ├── controllers/authController.js
│   │   ├── controllers/cardController.js
│   │   ├── middleware/auth.js
│   │   ├── middleware/validate.js
│   │   ├── routes/auth.js
│   │   ├── routes/cards.js
│   │   ├── utils/schedule.js
│   │   ├── app.js
│   │   └── server.js
│   ├── scripts/seed.js
│   ├── tests/api.test.js
│   ├── tests/schedule.test.js
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/ProtectedRoute.jsx
│   │   ├── pages/Login.jsx
│   │   ├── pages/Register.jsx
│   │   ├── pages/Dashboard.jsx
│   │   ├── pages/Cards.jsx
│   │   ├── pages/Review.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/auth/register` | Register user |
| `POST` | `/api/auth/login` | Login and get JWT |
| `GET` | `/api/auth/me` | Get current user (protected) |
| `GET` | `/api/cards?topic=&due=true` | List cards / filter by topic or due |
| `POST` | `/api/cards` | Create card |
| `PATCH` | `/api/cards/:id` | Update card (owner only) |
| `DELETE` | `/api/cards/:id` | Delete card (owner only) |
| `POST` | `/api/cards/:id/rate` | Rate card and reschedule |

## Setup & Installation

### Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone
```bash
git clone https://github.com/Varshinigarlapati963/recall.git
cd recall
```

### 2. Backend
```bash
cd server
npm install
```

Create `server/.env` from `.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string_with_/recall
JWT_SECRET=your_secret_here
```

Run seed and start server:
```bash
npm run seed
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 4. Demo login
After `npm run seed`:
- Email: `demo@recall.test`
- Password: `demo123`

### 5. Tests
```bash
cd server
npm test
```

Expected: 2 test suites passed, 16 tests passed.

## Instructions to Run the Application

1. Make sure `server/.env` has your MongoDB connection string and `JWT_SECRET`.
2. Terminal 1:
```bash
cd server
npm run seed
npm run dev
```
3. Terminal 2:
```bash
cd client
npm run dev
```
4. Open `http://localhost:5173` in the browser.
5. Login with `demo@recall.test` / `demo123`.
6. Dashboard shows due cards and total cards.
7. Click **Start Review** → **Show Answer** → rate **Again / Hard / Good / Easy**.
8. Click **Manage Cards** to add, filter, or delete cards.

## Screenshots

### Login Page
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Manage Cards
![Cards](screenshots/cards.png)

### Review — Question
![Review Question](screenshots/review-question.png)

### Review — Answer & Ratings
![Review Answer](screenshots/review-answer.png)

## Known Limitations

- No separate review-history collection; only `lastReviewedAt`, `reps`, and `lapses` are stored on each card.
- No rate limiting on login/register and no JWT revocation/blocklist.
- Day boundary uses server local time.
- No pagination on the card list.
- Added `require('dns').setServers(['8.8.8.8', '1.1.1.1'])` in `server.js`, `seed.js`, and `api.test.js` because Node.js on Windows had trouble resolving MongoDB Atlas SRV records on my network.
- Code0 organisation repository graph was not available in this setup; chat was used through free OpenRouter models by pasting file context directly.

## AI Development Experience — How I Used Code0

I installed the Code0 (CodeZero) VS Code extension and connected it to free OpenRouter models because Copilot CLI was not installed and no Frigga organisation repo index was available. So I pasted file contents into Code0 chat when I needed a review. Every suggestion was checked by hand and with tests.

### Activity 1 — Auth Architecture Review
- **What I asked Code0:** Review my Express + Mongoose JWT auth structure (`User.js`, `auth.js`, `validate.js`, `authController.js`, `routes/auth.js`).
- **How Code0 helped:** It could not read the repo index, so it gave a checklist of common JWT auth failures: password hashing, unique email index, password hash leakage, JWT verification/expiry, user enumeration, validation, rate limiting, and token revocation.
- **What I independently verified:** Passwords hashed with `bcrypt.hash(password, 10)`; `email` has `unique: true` + `409` duplicate check; `passwordHash` excluded with `.select('-passwordHash')`; Bearer-only JWT middleware; 7-day expiry; generic `"Invalid credentials"` for wrong email/password; `422` on invalid input.
- **Final outcome:** Register `201` + token, `/me` `200` with valid token, `/me` `401` without valid token, invalid body `422`. Rate limiting and token revocation are listed as known limitations.

### Activity 2 — Spaced-Repetition Algorithm Review
- **What I asked Code0:** Review `src/utils/schedule.js` (`computeNext(card, rating)`) for boundary bugs and test cases.
- **How Code0 helped:** Pointed out real gaps: missing `ease`, `intervalDays`, or `lapses` could produce `NaN`; `hard` did not guard missing `intervalDays`; unknown rating silently passed through; `clampEase(null)` coerced differently from `undefined`.
- **What I independently verified:** Confirmed Mongoose defaults protect normal database cards and route validation rejects invalid ratings with `422`. Hardened `schedule.js` with finite-number defaults and explicit throw on invalid rating. Added `tests/schedule.test.js`.
- **Final outcome:** All boundary tests passed. New card + `good` gives `intervalDays: 3`; `again` gives `1` and increments `lapses`.

### Activity 3 — Validation & Error Handling Check
- **What I asked Code0:** Identify validation and error-handling gaps across auth and card routes.
- **How Code0 helped:** Reminded me to validate every write route and keep error responses consistent.
- **What I independently verified:** Tested invalid register body (`422`), missing card question (`422`), missing token (`401`), and another user accessing a card (`404`).
- **Final outcome:** Consistent `{ success:false, message }` error handling verified via PowerShell requests and Supertest.

### Activity 4 — Debugging MongoDB Atlas Connection on Windows
- **What I asked/checked with Code0:** Backend crashed on Windows with `querySrv ECONNREFUSED _mongodb._tcp.cluster0...`.
- **How Code0 helped:** Guided isolating the issue to Node.js DNS SRV resolution on Windows instead of an Atlas cluster failure.
- **What I independently verified:** Added `require('dns').setServers(['8.8.8.8', '1.1.1.1'])` at the top of `server.js`, `seed.js`, and `tests/api.test.js`, then verified `MongoDB connected` and `/api/health` returning `{"success":true,"message":"ok"}`.
- **Final outcome:** Backend, seed script, and Jest tests connected reliably to MongoDB Atlas.

### Activity 5 — Test Case Design
- **What I asked Code0:** Suggest edge cases for spaced repetition and API tests.
- **How Code0 helped:** Suggested boundary cases for empty cards, ease floor/ceiling, invalid ratings, due-date filtering, and cross-user access.
- **What I independently verified:** Created `tests/api.test.js` (10 tests) and `tests/schedule.test.js` (6 tests), reviewed every assertion, and ran `npm test`.
- **Final outcome:** `16/16` tests passed covering auth flow, card CRUD, validation, due filtering, rating boundaries, and user isolation.