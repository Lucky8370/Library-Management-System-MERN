import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

function PlaceholderPage({ title }) {
  return (
    <div className="container-fluid p-4">
      <h1>{title}</h1>
      <p>This page is under development.</p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Authentication */}
      <Route path="/login" element={<PlaceholderPage title="Login" />} />
      <Route path="/register" element={<PlaceholderPage title="Register" />} />

      {/* Books */}
      <Route
        path="/books"
        element={<PlaceholderPage title="Books Catalogue" />}
      />
      <Route
        path="/books/new"
        element={<PlaceholderPage title="Add New Books" />}
      />
      <Route
        path="/books/:id"
        element={<PlaceholderPage title="Books Details" />}
      />
      <Route
        path="/books/:id/edit"
        element={<PlaceholderPage title="Edit Book" />}
      />

      {/* Categories */}
      <Route
        path="/categories"
        element={<PlaceholderPage title="Categories" />}
      />
      <Route
        path="/categories/new"
        element={<PlaceholderPage title="Add Category" />}
      />
      <Route
        path="/categories/:id/edit"
        element={<PlaceholderPage title="Edit Category" />}
      />

      {/* Transactions  */}
      <Route
        path="/transactions"
        element={<PlaceholderPage title="All Transactions" />}
      />
      <Route
        path="/transactions/my"
        element={<PlaceholderPage title="My Transactions" />}
      />

      {/* default route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* unknown url */}
      <Route
        path="*"
        element={<PlaceholderPage title=" 404 - Page Not Found!" />}
      />
    </Routes>
  );
}

export default App;
