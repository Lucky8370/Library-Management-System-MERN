# Library Management System (LMS)

A full-stack Library Management System built with the MERN stack. The project provides a web interface for managing books, categories, library users, and book issue/return transactions. Access to management operations is controlled by user roles: **Admin**, **Librarian**, and **Student**.

> **Project status:** The backend API and React frontend have been developed as part of an internship/academic project. The frontend is being integrated and verified against the backend. Deployment configuration may need to be completed for the live demo.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Database Models](#database-models)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Deployment](#deployment)
- [Security Notes](#security-notes)
- [Current Limitations and Future Improvements](#current-limitations-and-future-improvements)

## Overview

The Library Management System is designed to digitize common library operations through a centralized web application. Authorized staff can maintain the book catalogue and categories, issue books to students, and process returns. Students can browse the catalogue and view their own borrowing history.

The application uses a **single shared frontend interface**. Navigation and available actions are displayed according to the authenticated user's role. The Express backend independently validates authentication and authorization; hiding a button in the frontend is not treated as a security control.

## Features

### Authentication and users

- Student registration.
- Login using email and password.
- Password hashing with `bcryptjs`.
- JSON Web Token (JWT) authentication.
- Role-based authorization for protected API operations.
- User roles: `admin`, `librarian`, and `student`.

### Book management

- Create, view, update, and delete book records according to role permissions.
- Browse the book catalogue and view individual book details.
- Associate each book with a category.
- Store book information including title, author, ISBN, publisher, publication year, description, total copies, available copies, and optional cover image URL.
- Populate category details when retrieving books.

### Category management

- Create and view categories.
- Update and delete categories according to role permissions.
- Store category name, description, and active status.

### Library transactions

- Issue a book to a student.
- Set a due date when a book is issued (14 days after issue, as implemented in the backend).
- Return an issued book.
- Track issue date, due date, return date, student, book, and staff member who issued it.
- View all transactions for authorized staff.
- View the logged-in student's own transactions.
- Use MongoDB sessions/transactions for issue and return operations so inventory and transaction updates are handled atomically, where supported by the MongoDB deployment.

## User Roles and Permissions

| Feature | Admin | Librarian | Student |
|---|:---:|:---:|:---:|
| Browse books and view book details | Yes | Yes | Yes |
| Add books | Yes | Yes | No |
| Edit books | Yes | Yes | No |
| Delete books | Yes | No | No |
| View categories | Yes | Yes | Yes |
| Create categories | Yes | Yes | No |
| Update categories | Yes | No | No |
| Delete categories | Yes | No | No |
| Issue and return books | Yes | Yes | No |
| View all transactions | Yes | Yes | No |
| View own transactions | Not exposed as a staff feature | Not exposed as a staff feature | Yes |

The backend route middleware is the final authority for permissions. The frontend should reflect these permissions in its navigation and controls.

## Technology Stack

### Frontend

- React
- Vite
- JavaScript
- React Router DOM
- Axios
- Bootstrap
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`
- `cors`
- `dotenv`

### Development tools

- Git and GitHub
- Visual Studio Code / Visual Studio
- MongoDB Atlas
- MongoDB Compass
- Postman or equivalent API client

## Project Structure

The repository is organized into separate frontend and backend applications:

```text
Library-Management-System/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Request handling and business logic
│   │   ├── middleware/      # Authentication and role authorization
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API route definitions
│   │   └── server.js        # Express application entry point
│   ├── package.json
│   └── .env                 # Local secrets; not committed
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/          # Images and other static assets
│   │   ├── components/      # Reusable interface components
│   │   ├── context/         # Shared React state
│   │   ├── pages/           # Application pages
│   │   ├── services/        # Axios/API configuration
│   │   ├── utils/           # Helper functions
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

> The exact folder contents may evolve as frontend integration continues. Keep the README structure synchronized with the repository.

## Database Models

### User

| Field | Description |
|---|---|
| `name` | User's full name |
| `email` | Unique email address |
| `password` | Hashed password |
| `role` | `student`, `librarian`, or `admin` |
| `phone` | Optional phone number |
| `isActive` | Account active status |

### Book

| Field | Description |
|---|---|
| `title` | Book title |
| `author` | Author name |
| `isbn` | Unique ISBN |
| `category` | Reference to a Category document |
| `description` | Optional book description |
| `publisher` | Optional publisher |
| `publishedYear` | Publication year |
| `totalCopies` | Total copies owned |
| `availableCopies` | Copies currently available |
| `coverImage` | Optional cover image URL |

### Category

| Field | Description |
|---|---|
| `name` | Category name |
| `description` | Category description |
| `isActive` | Whether the category is active |

### Transaction

| Field | Description |
|---|---|
| `student` | Reference to the borrowing user |
| `book` | Reference to the borrowed book |
| `issuedBy` | Reference to the staff user who issued the book |
| `issueDate` | Issue date |
| `dueDate` | Expected return date |
| `returnDate` | Actual return date, if returned |
| `status` | `issued`, `returned`, or `overdue` |

All models use Mongoose timestamps where configured.

## API Reference

All endpoints are prefixed with `/api`. Protected endpoints require a valid JWT in the request header:

```http
Authorization: Bearer <accessToken>
```

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a student account |
| POST | `/api/auth/login` | Public | Authenticate and receive an access token |

Registration creates a `student` account by default. Admin and librarian roles must be assigned through an authorized administrative process; public registration does not allow a user to choose a privileged role.

### Books

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/books` | Authenticated users | Get all books |
| GET | `/api/books/:id` | Authenticated users | Get one book |
| POST | `/api/books` | Admin, Librarian | Create a book |
| PUT | `/api/books/:id` | Admin, Librarian | Update a book |
| DELETE | `/api/books/:id` | Admin | Delete a book |

### Categories

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/categories` | Authenticated users | Get all categories |
| GET | `/api/categories/:id` | Authenticated users | Get one category |
| POST | `/api/categories` | Admin, Librarian | Create a category |
| PUT | `/api/categories/:id` | Admin | Update a category |
| DELETE | `/api/categories/:id` | Admin | Delete a category |

### Transactions

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/transactions/issue` | Admin, Librarian | Issue a book to a student |
| PUT | `/api/transactions/:id/return` | Admin, Librarian | Return an issued book |
| GET | `/api/transactions` | Admin, Librarian | Get all transactions |
| GET | `/api/transactions/my` | Student | Get the logged-in student's transactions |

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (LTS version recommended)
- npm
- MongoDB Atlas account or a compatible MongoDB deployment
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Lucky8370/Library-Management-System.git
cd Library-Management-System
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure backend environment variables

Create the backend environment file at the path loaded by your backend's `dotenv` configuration. In the current local setup this is `backend/src/.env`.

Example keys (use your own values; never commit this file):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_long_random_secret
```

The MongoDB connection string must point to a database you intend to use. Do not publish credentials or copy a real connection string into this README.

### 4. Install frontend dependencies

Open a second terminal from the repository root:

```bash
cd frontend
npm install
```

### 5. Configure the frontend API address

The frontend must call the deployed backend URL when hosted publicly. Configure the API base URL through a Vite environment variable (for example, `VITE_API_BASE_URL`) if the frontend has been set up to read it. Do not leave `localhost` as the production API address.

For local development, the API base URL is typically:

```text
http://localhost:5000/api
```

## Running the Application

Run the backend in the first terminal:

```bash
cd backend
npm run dev
```

Run the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`, while the Express API runs at `http://localhost:5000` unless configured otherwise.

## Deployment

A no-cost demonstration deployment can use separate hosting for the frontend and backend, with MongoDB Atlas as the database provider:

| Part | Suggested platform | Deployment type |
|---|---|---|
| React + Vite frontend | Vercel Hobby or Render Static Site | Static site |
| Express backend | Render Free Web Service | Node.js web service |
| MongoDB | MongoDB Atlas Free cluster, if available for the account/region | Managed database |

Before deployment:

1. Push the latest code to GitHub.
2. Ensure `.env`, credentials, and local secrets are excluded from Git.
3. Set backend environment variables in the hosting provider's dashboard.
4. Set the frontend API base URL to the public backend URL.
5. Configure backend CORS to allow the deployed frontend origin.
6. Add the hosting environment's public URL to the relevant provider settings if required.
7. Test login, catalogue retrieval, category retrieval, and transaction operations against the deployed API.

**Free-tier caveat:** Free hosting has usage and availability limits. Render free web services spin down after 15 minutes without inbound traffic and can take around a minute to wake on the next request. This can make the first request during a demonstration noticeably slow. Check each provider's current plan limits before deployment.

## Security Notes

- Never commit `.env` files, database credentials, JWT secrets, or access tokens.
- Use environment variables for secrets and deployment-specific configuration.
- Keep backend authentication and role checks enabled for protected routes.
- Do not rely on frontend-only role checks to protect data or operations.
- Use HTTPS for public deployments.
- Use a strong, unique `ACCESS_TOKEN_SECRET` in the deployed environment.
- Restrict production CORS to the frontend's deployed origin rather than leaving an unnecessarily broad policy.
- Use a dedicated database and credentials for a public demo; do not expose personal or sensitive data.

## Current Limitations and Future Improvements

Potential improvements include:

- Complete end-to-end verification of every frontend page against the deployed backend.
- Add robust backend validation and consistent HTTP error responses for duplicate ISBN and invalid inventory values.
- Add a profile endpoint if the frontend needs authenticated user details beyond the ID and role in the JWT.
- Add automated backend and frontend tests to the repository.
- Add pagination, filtering, and search for larger catalogues.
- Add a reliable overdue-status update process.
- Improve production CORS configuration and centralized error handling.
- Add deployment monitoring and clearer API health checks.

## Author

**Library Management System** — MERN Stack Academic / Internship Project.

GitHub repository: https://github.com/Lucky8370/Library-Management-System
