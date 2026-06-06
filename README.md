# Store Rating Platform - Full Stack Web Application

A full-stack, role-based store rating platform featuring authentication, a PostgreSQL database, an Express API with JWT authorization, and a high-fidelity Vite React frontend with premium custom design.

---

## Project Overview

The Store Rating Platform is a comprehensive web application designed to allow users to browse stores, view ratings, and submit detailed store reviews. The platform incorporates a strict role-based access control (RBAC) model to distinguish between standard users, store owners, and system administrators. 

- **Users** can browse stores, rate them on a 1-to-5 star scale, and write textual reviews.
- **Store Owners** have a tailored dashboard to monitor their store's overall performance and respond directly to user reviews.
- **System Administrators** can manage user profiles, create and allocate new stores, view system-wide stats, and manage assignments.

Built with performance, security, and aesthetics in mind, this platform leverages a secure backend API, robust relational constraints, and a highly responsive, custom-styled frontend shell.

---

## Features

- **Role-Based Access Control (RBAC)**: Secure access routes and dynamic navigation components tailored specifically to `ADMIN`, `USER`, and `STORE_OWNER` roles.
- **Secure Authentication**: User sign-up, login, and password management backed by JWT (JSON Web Tokens) and secure password hashing using Bcrypt.js.
- **Interactive Ratings & Feedback**: Real-time star rating selector for users and feedback table with response capabilities for store owners.
- **Admin Dashboard**: System-wide statistics and metrics, plus full CRUD capabilities for stores and users, including allocating stores to owners.
- **Robust Client/Server Validation**: Complete validation of names, email addresses, and secure password constraints on both the frontend and backend.
- **High-Fidelity UI/UX**: Custom styling built entirely with Vanilla CSS. Features sleek dark/light design patterns, glassmorphism, responsive CSS grids, loading skeleton screens, custom sliders, and smooth animations.
- **Toast Notifications**: Built-in Toast context and provider to slide up clear success, info, and error alerts as users interact with the app.

---

## Tech Stack

### Frontend
- **React.js (v18)**: Component-based architecture for interactive state representation.
- **React Router (v6)**: Declarative routing with client-side role guards and authentication checks.
- **Axios**: HTTP client configuration with interceptors for attaching JWT tokens and handling standard responses.
- **Context API**: Global state management for authentication status and notifications dispatching.
- **Lucide Icons**: Light-weight, customizable vector SVG icons.
- **Vanilla CSS**: Premium bespoke stylesheet featuring modern variables, responsive layouts, and animations.

### Backend
- **Node.js & Express.js**: Fast, minimalist REST API framework.
- **JWT (JSON Web Tokens)**: Secure, stateless token-based authorization.
- **Bcrypt.js**: Industry-standard cryptographic password hashing.
- **Morgan & CORS**: Production-grade logging and Cross-Origin Resource Sharing.

### Database
- **PostgreSQL**: Robust relational database. Features composite unique indexes, check constraints, and auto-updating modification-time triggers.

---

## Project Structure

```text
Store/
├── backend/
│   ├── config/
│   │   └── db.js                 # PostgreSQL connection pool configuration
│   ├── controllers/
│   │   ├── authController.js     # User registration, login, and profile updates
│   │   ├── ratingController.js   # Rating actions (POST/PUT), Owner feedback replies
│   │   ├── storeController.js    # Store CRUD, Owner allocations
│   │   └── userController.js     # User profiles CRUD, Admin statistics
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification & RBAC access guards
│   │   └── validationMiddleware.js # Form request payload validators
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/* endpoints
│   │   ├── ratingRoutes.js       # /api/ratings/* endpoints
│   │   ├── storeRoutes.js        # /api/stores/* endpoints
│   │   └── userRoutes.js         # /api/users/* endpoints
│   ├── validators/
│   │   └── rules.js              # Core validation constraints (regex, length limits)
│   ├── .env.example              # Template configuration for environment variables
│   ├── package.json              # Backend script commands and NPM dependencies
│   ├── package-lock.json         # Lockfile for backend dependencies
│   ├── schema.sql                # PostgreSQL DB schema build script
│   ├── seed.js                   # Schema rebuild and dummy data seeder script
│   └── server.js                 # Express server bootstrap
│
├── frontend/
│   ├── public/                   # Static public assets
│   ├── src/
│   │   ├── assets/               # Static image assets
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Sticky navigation header showing user profile info
│   │   │   ├── Sidebar.jsx       # Left navigation (dynamic links based on role)
│   │   │   ├── ProtectedRoute.jsx # Client auth & role route guards
│   │   │   ├── StarRating.jsx    # Interactive star rating selector and indicator
│   │   │   └── Toast.jsx         # Slide-in custom alert banner
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Client-side session and auth persistence
│   │   │   └── ToastContext.jsx  # Context for dispatching temporary toast alerts
│   │   ├── hooks/
│   │   │   └── useToast.js       # Custom React hook to trigger toast alerts easily
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx # Grid-based layout wrapper for dashboards
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx # Quick stats view
│   │   │   │   ├── StoreManagement.jsx # Stores list table with CRUD and owner assignment
│   │   │   │   ├── UserManagement.jsx # User accounts dashboard
│   │   │   │   └── UserDetails.jsx   # Specific profile detail view
│   │   │   ├── owner/
│   │   │   │   └── OwnerDashboard.jsx # Core average ratings and reviews reply page
│   │   │   ├── user/
│   │   │   │   └── StoreListing.jsx   # Stores listing view and inline ratings
│   │   │   ├── ChangePassword.jsx # Shared credentials reset page
│   │   │   ├── Login.jsx         # Slick user login page
│   │   │   ├── Register.jsx      # Multi-role register form
│   │   │   └── ErrorPage.jsx     # Modern 404 page
│   │   ├── services/
│   │   │   └── api.js            # Axios client with interceptors
│   │   ├── utils/
│   │   │   └── validation.js     # Frontend form validator logic
│   │   ├── App.jsx               # React Router config map
│   │   ├── index.css             # Main styling tokens and variables sheet
│   │   └── main.jsx              # DOM entry point
│   ├── index.html                # Main entry HTML template
│   ├── package.json              # Frontend script commands and dependencies
│   ├── package-lock.json         # Lockfile for frontend dependencies
│   └── vite.config.js            # Vite compiler rules & proxy configurations
│
├── .gitignore                    # Git tracking ignore file
└── README.md                     # Project documentation
```

---

## Installation Steps

Ensure you have **Node.js (v16+)** and **PostgreSQL (v12+)** installed locally.

### 1. Repository Setup
Clone this repository to your local machine:
```bash
git clone https://github.com/your-username/store-rating-platform.git
cd store-rating-platform
```

### 2. Backend Installation & Environment Configuration
Navigate to the `backend` folder:
```bash
cd backend
npm install
```
Create a `.env` file from the example template:
```bash
cp .env.example .env
```
Open `.env` and configure your database parameters and JWT secret key:
```env
PORT=5000
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=storerating
JWT_SECRET=your_jwt_secret_key
```

### 3. Frontend Installation
Open a new terminal window, navigate to the `frontend` folder, and install the required dependencies:
```bash
cd frontend
npm install
```

---

## Database Setup

1. Run the following command in a SQL query window or via `psql` to create a new database:
   ```sql
   CREATE DATABASE storerating;
   ```
2. Run the seed script to build all required database tables and populate them with standard testing data:
   ```bash
   # Make sure you are in the /backend directory
   npm run seed
   ```
3. Start the backend API server:
   ```bash
   npm start
   ```
   The server will start running on `http://localhost:5000`.

4. Start the frontend Vite development server:
   ```bash
   # Make sure you are in the /frontend directory
   npm run dev
   ```
   The application will run locally at `http://localhost:5173`. Open this URL in your web browser.

---

## Default Seed Credentials

After running the database seed script, you can log in using these default credentials:

### 1. System Administrator
- **Email**: `admin@storerating.com`
- **Password**: `Admin@1234`
- **Role**: `ADMIN`
- **Dashboard**: `/admin/dashboard`

### 2. Normal User
- **Email**: `normaluser@storerating.com`
- **Password**: `User@1234`
- **Role**: `USER`
- **Dashboard**: `/stores`

### 3. Store Owner
- **Email**: `storeowner@storerating.com`
- **Password**: `Owner@1234`
- **Role**: `STORE_OWNER`
- **Dashboard**: `/owner/dashboard`

*(An additional 4 owners, `owner2` to `owner5`, and 9 normal users are created automatically to populate full rating metrics).*

---

## Screenshots Section Placeholder

> [!NOTE]
> Add screenshots of the interface here once running.
> Use the following naming convention when saving assets in the `frontend/src/assets/` directory:

| Interface Page | Description | Placeholder Image |
| :--- | :--- | :--- |
| **Login Screen** | Sleek glassmorphism login UI | `![Login Screen](/frontend/src/assets/screenshots/login.png)` |
| **User Stores List** | Store listing grid with stars | `![Stores List](/frontend/src/assets/screenshots/stores_list.png)` |
| **Owner Dashboard** | Interactive feedback and statistics | `![Owner Dashboard](/frontend/src/assets/screenshots/owner_dashboard.png)` |
| **Admin Panel** | Stats overview and users management tables | `![Admin Dashboard](/frontend/src/assets/screenshots/admin_dashboard.png)` |

---

## Future Enhancements

- **Dynamic Search & Filters**: Add interactive search bars and category tags to browse stores by rating, location, or industry type.
- **Email Notifications**: Integration with Nodemailer to notify owners when new ratings are submitted or users when owners respond to reviews.
- **Analytics Dashboards**: Visual charts using Chart.js or Recharts to represent rating history trends over time for Store Owners and Admins.
- **Password Recovery Flow**: Full reset token flow using secure verification links sent to the registered email address.
- **Performance Optimizations**: Database indexing updates and image lazy-loading to scale with thousands of stores.
