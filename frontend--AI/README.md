# Library Management System — Frontend

React + Vite frontend integrated with the supplied Express/Mongoose API.

## Requirements

- Node.js 18+ (Node 20 LTS recommended)
- The LMS backend running and connected to MongoDB

## Setup

1. Extract this folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_API_URL=http://localhost:5000/api` (or your deployed API base URL).
5. Run `npm run dev` and open the Vite URL shown in the terminal.
6. For a production build, run `npm run build`.

## Backend endpoints used

- `POST /auth/register`, `POST /auth/login`
- `GET /books`, `GET /books/:id`, `POST /books`, `PUT /books/:id`, `DELETE /books/:id`
- `GET /categories`, `GET /categories/:id`, `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id`
- `POST /transactions/issue`, `PUT /transactions/:id/return`, `GET /transactions`, `GET /transactions/my`

All protected requests send `Authorization: Bearer <accessToken>`.

## Role-based UI

- Student: browse books/categories; view their own transactions.
- Librarian: student permissions plus add/edit books, create categories, view all transactions, issue and return books.
- Admin: librarian permissions plus delete books, edit/delete categories.

The backend remains the authority for authorization. Hiding a control in the UI is only a usability layer; API middleware still enforces roles.

## Backend limitations reflected in the UI

- Registration creates a `student` account only. Admin/librarian accounts must already exist in the database or be provisioned through the backend; the frontend does not expose role selection.
- Login returns only an access token. The frontend decodes the token to obtain the user ID and role; no user name/email is available from the current API.
- There is no student-list endpoint. The issue-book form therefore asks staff to enter the student's MongoDB ObjectId, matching `POST /transactions/issue` (`{ studentId, bookId }`).
- There is no upload endpoint, so book cover images use the existing `coverImage` URL field.
- The backend transaction model supports `overdue`, but the backend does not automatically update transaction status. The UI calculates overdue display from `dueDate` while preserving the backend's stored status.

## Security

Do not put MongoDB credentials, JWT secrets, or backend `.env` files in the frontend. Only the public API base URL belongs in the Vite environment file. Vite variables are exposed to the browser.

## MongoDB transaction requirement

The backend's issue/return controllers use Mongoose sessions and `withTransaction()`. MongoDB must run as a replica set (Atlas does this by default). A standalone local MongoDB server will reject those transaction operations even if the frontend request is correct.
