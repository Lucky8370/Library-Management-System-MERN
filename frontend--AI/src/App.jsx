import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { BooksPage, BookDetailsPage, BookFormPage } from "./pages/BooksPage";
import { CategoriesPage, CategoryFormPage } from "./pages/CategoriesPage";
import TransactionsPage from "./pages/TransactionsPage";
import { useAuth } from "./auth/AuthContext";
function HomeRedirect() {
  const { token } = useAuth();
  return <Navigate to={token ? "/books" : "/login"} replace />;
}
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/books" element={<BooksPage />} />
          <Route path="/books/:id" element={<BookDetailsPage />} />
          <Route element={<ProtectedRoute roles={["admin", "librarian"]} />}>
            <Route path="/books/new" element={<BookFormPage />} />
            <Route path="/books/:id/edit" element={<BookFormPage edit />} />
            <Route path="/transactions" element={<TransactionsPage />} />
          </Route>
          <Route path="/categories" element={<CategoriesPage />} />
          <Route element={<ProtectedRoute roles={["admin", "librarian"]} />}>
            <Route path="/categories/new" element={<CategoryFormPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={["admin"]} />}>
            <Route
              path="/categories/:id/edit"
              element={<CategoryFormPage edit />}
            />
          </Route>
          <Route path="/my-transactions" element={<TransactionsPage mine />} />
        </Route>
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
