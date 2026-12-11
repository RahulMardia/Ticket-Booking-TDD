# StagePass — Event Ticket Booking System (TDD)

StagePass is a full-stack **Event Ticket Booking System** built using **Test-Driven Development (TDD)** following a strict **Red–Green–Refactor** workflow. It provides a RESTful Express + TypeScript + MongoDB backend and a responsive React + TypeScript + Tailwind CSS + Redux frontend.

---

## Key Features

### User & Authentication
- **JWT Authentication**: Secure user registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with bcrypt password hashing and role-based access control (`user` / `admin`).
- **Role-Protected Routing**: Separate User and Admin portals (`ProtectedRoute` / `PublicRoute`).

### Events & Search
- **Upcoming Events Feed**: `GET /api/events` automatically excludes past events and sorts upcoming events chronologically.
- **Flexible Multi-Criteria Search**: `GET /api/events/search` filters by keyword across name/venue/eventCode/category, category dropdown, local-timezone-safe date range (`startDate` / `endDate`), and price range (`minPrice` / `maxPrice`), triggered explicitly on **Apply Filters**.
- **Unique Event Code Enforcement**: Rejects creating or updating an event with an existing `eventCode` (`409 Conflict`).

### Ticket Bookings & Cancellations
- **Inline Ticket Booking**: Choose ticket quantity (`1..seatsAvailable`) directly on each event card with live total price calculation. Booking buttons automatically disable when **Sold Out** or when the **Event Started**.
- **Atomic Seat Management**: Validations enforce whole numbers `>= 1`, `<= seatsAvailable`, and block past-event bookings without altering available seats.
- **Persistent Booking Records**: Stores `user`, `event`, `tickets`, `totalPrice`, `bookedAt`, and `status` (`confirmed` / `cancelled`).
- **My Bookings & Pre-Event Cancellation**: Users can view their bookings and cancel confirmed bookings before an event starts—restoring seats back to `seatsAvailable` and preventing double cancellation.

### Admin Event Command Center
- **Full Event CRUD**: Create, update (including `eventCode`), and delete events.
- **Add Seats**: Increment `seatsAvailable` for any event via `POST /api/events/:id/add-seats`.

---

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`
- **Backend Testing**: Jest, Supertest, `mongodb-memory-server`, ESLint, Prettier
- **Frontend**: React, TypeScript, Vite, Tailwind CSS (separated `.css` + `.tsx` components), Redux Toolkit, React Router DOM, Axios, Lucide React
- **Frontend Testing**: Vitest, React Testing Library, jsdom, oxlint

---

## Project Structure

```text
TicketBookingTDD/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment validation & MongoDB connection
│   │   ├── controllers/     # Auth, Event, Booking controllers
│   │   ├── middleware/      # JWT auth, Admin guard, Global error handler
│   │   ├── models/          # Mongoose schemas (User, Event, Booking)
│   │   ├── routes/          # Express routers (/health, /auth, /events, /bookings)
│   │   ├── services/        # Business logic & atomic seat updates
│   │   ├── types/           # Shared API response interfaces
│   │   └── utils/           # AppError, asyncHandler, JWT, password helpers
│   └── tests/               # Jest + Supertest integration test suites
├── frontend/
│   └── src/
│       ├── components/      # Layout wrappers, UI primitives, Event/Admin cards, EventFilter, ThemedDatePicker
│       ├── lib/             # Axios API client & endpoint constants
│       ├── pages/           # LandingPage, Login, AdminLogin, Register, Dashboard, MyBookings, AdminDashboard, AddEvent, EditEvent, ErrorPage
│       ├── redux/           # Store, reducer, auth/event/booking thunks
│       ├── routes/          # AppRoutes (Public, Protected, Error & Fallback)
│       └── tests/           # Vitest action & UI test suites
├── docs/                    # Application screenshots
└── prompts/                 # Raw exported AI chat session histories
```

---

## Local Setup Instructions

### Prerequisites
- **Node.js** (v18+)
- **MongoDB** (Local MongoDB or MongoDB Atlas URI)

### 1. Backend Setup
1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```
   *(On Windows PowerShell, use `npm.cmd install` if `.ps1` script execution is restricted.)*

2. Create `backend/.env` (see `backend/.env.example`):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/event-ticket-booking
   JWT_SECRET=your_super_secret_key
   JWT_EXPIRES_IN=7d
   ADMIN_EMAIL=admin@ticketbooking.com
   ADMIN_PASSWORD=Admin@123
   ```

3. Start the backend development server:
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 2. Frontend Setup
1. Open a new terminal, navigate to the frontend directory, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Create `frontend/.env` (see `frontend/.env.example`):
   ```env
   VITE_BACKEND_URL=http://localhost:5000
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## API Endpoints Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a user account |
| `POST` | `/api/auth/login` | Public | Authenticate user/admin & return JWT |
| `POST` | `/api/events` | Admin | Create an event (unique `eventCode`) |
| `GET` | `/api/events` | Protected | List all upcoming events |
| `GET` | `/api/events/search` | Protected | Search by name, venue, category, date range, price range |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Book `{ tickets }` for an upcoming event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add `{ seats }` to an event |
| `GET` | `/api/bookings/me` | Protected | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Protected | Cancel own booking before event starts |

---

## Test Report

### Backend Test Suite (`cd backend && npm run test:coverage`)
```text
------------------------|---------|----------|---------|---------|------------------------------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s                        
------------------------|---------|----------|---------|---------|------------------------------------------
All files               |   91.01 |    72.81 |      95 |   90.76 |                                          
 src                    |     100 |      100 |     100 |     100 |                                          
  app.ts                |     100 |      100 |     100 |     100 |                                          
 src/config             |      50 |    43.75 |       0 |      50 |                                          
  env.ts                |      50 |    43.75 |       0 |      50 | 25-30                                    
 src/controllers        |     100 |      100 |     100 |     100 |                                          
  booking.controller.ts |     100 |      100 |     100 |     100 |                                          
  event.controller.ts   |     100 |      100 |     100 |     100 |                                          
  user.controller.ts    |     100 |      100 |     100 |     100 |                                          
 src/middleware         |      70 |       70 |     100 |   68.96 |                                          
  auth.middleware.ts    |   93.75 |      100 |     100 |   93.75 | 24                                       
  error.middleware.ts   |   42.85 |       25 |     100 |   38.46 | 20-43                                    
 src/models             |     100 |      100 |     100 |     100 |                                          
  Booking.ts            |     100 |      100 |     100 |     100 |                                          
  Event.ts              |     100 |      100 |     100 |     100 |                                          
  User.ts               |     100 |      100 |     100 |     100 |                                          
 src/routes             |     100 |      100 |     100 |     100 |                                          
  auth.routes.ts        |     100 |      100 |     100 |     100 |                                          
  booking.routes.ts     |     100 |      100 |     100 |     100 |                                          
  event.routes.ts       |     100 |      100 |     100 |     100 |                                          
  health.routes.ts      |     100 |      100 |     100 |     100 |                                          
 src/services           |   91.01 |    79.22 |     100 |   90.36 |                                          
  auth.service.ts       |     100 |      100 |     100 |     100 |                                          
  booking.service.ts    |   90.74 |       80 |     100 |      90 | 39,53-54,94,108                          
  event.service.ts      |   88.17 |     74.5 |     100 |   87.35 | 30,54,58,111,119,132,155,168,175,182,191 
 src/utils              |     100 |      100 |     100 |     100 |                                          
  AppError.ts           |     100 |      100 |     100 |     100 |                                          
  asyncHandler.ts       |     100 |      100 |     100 |     100 |                                          
  jwt.ts                |     100 |      100 |     100 |     100 |                                          
  password.ts           |     100 |      100 |     100 |     100 |                                          
------------------------|---------|----------|---------|---------|------------------------------------------
Test Suites: 12 passed, 12 total
Tests:       51 passed, 51 total
Snapshots:   0 total
```

### Frontend Test Suite (`cd frontend && npm test`)
```text
 ✓ src/tests/login.test.ts (2 tests)
 ✓ src/tests/adminLogin.test.ts (2 tests)
 ✓ src/tests/register.test.ts (2 tests)
 ✓ src/tests/pages.test.tsx (6 tests)
 ✓ src/tests/getEvents.test.ts (2 tests)
 ✓ src/tests/addEvent.test.ts (2 tests)
 ✓ src/tests/updateEvent.test.ts (2 tests)
 ✓ src/tests/deleteEvent.test.ts (1 test)
 ✓ src/tests/addSeats.test.ts (1 test)
 ✓ src/tests/eventsUi.test.tsx (7 tests)
 ✓ src/tests/bookEvent.test.ts (2 tests)
 ✓ src/tests/myBookings.test.ts (3 tests)
 ✓ src/tests/bookingsUi.test.tsx (3 tests)

 Test Files  13 passed (13)
      Tests  35 passed (35)
```

---

## Screenshots

*(Add your captured screenshots to `docs/` and verify the filenames match below:)*

- **Landing Page**: `![Landing Page](docs/landing.png)`
- **Login & Registration**: `![Login Page](docs/login.png)`
- **Upcoming Events & Filters**: `![Upcoming Events](docs/dashboard.png)`
- **My Bookings & Cancellation**: `![My Bookings](docs/my-bookings.png)`
- **Admin Command Center**: `![Admin Dashboard](docs/admin-dashboard.png)`

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini 4 Hydrogen)**: Used as my primary pair-programming assistant across backend APIs, frontend UI, TDD test authoring, and debugging.

### How I Used AI
1. **Requirements Analysis & Architecture Planning**: I asked the AI to audit the assessment PDF alongside my existing Express/React project conventions to identify domain differences (such as the new `Booking` model, unique `eventCode`, upcoming-only listing, multi-criteria search, and pre-event cancellation rules) before writing any code.
2. **Test-Driven Development (Red–Green–Refactor)**: For each slice—Health, Auth, Events CRUD/Search, Bookings/Cancellation, and Frontend Redux/UI—I instructed the AI to write failing Jest/Supertest or Vitest/Testing Library specs first, verify the **Red** failure, and then implement the minimal **Green** code to pass.
3. **UI Design & Separated CSS Architecture**: I collaborated with the AI to iterate on the `#304B8E` / `#4688BD` / `#83D7EA` / `#F0EFE0` palette, separate `.css` stylesheets from `.tsx` components, and build a custom `ThemedDatePicker` component to replace inconsistent native browser date popups.
4. **Debugging & Edge-Case Fixes**: I used the AI to diagnose CSS utility collisions (e.g., `CardFooter` padding overriding form spacing), local timezone (`+05:30` IST) boundary mismatches on date-range filters, multi-word search matching, and preventing automatic search requests before clicking **Apply Filters**.

### Reflection on AI Impact
Using AI significantly accelerated boilerplate setup, test coverage expansion, and iterative UI refinement while keeping me focused on reviewing visual layout, enforcing strict TDD commit boundaries, and verifying every business rule against the requirements. Reviewing AI-generated UI and test outputs interactively (catching layout shifts, date-picker styling, and filter behavior) ensured the final application felt intentional, tested, and production-ready.
