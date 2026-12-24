import React from "react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Search,
  Plus,
  BookOpen,
  Pencil,
  Trash2,
  ArrowLeft,
  CalendarDays,
  UserRound,
  Hash,
  Layers,
  BookMarked,
  X,
} from "lucide-react";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import Toast from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

export function BooksPage() {
  const { user } = useAuth();
  const staff = ["admin", "librarian"].includes(user?.role);
  const admin = user?.role === "admin";
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/books");
      setBooks(data);
    } catch (e) {
      setToast({
        type: "error",
        message: errorMessage(e, "Could not load books"),
      });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const filtered = useMemo(
    () =>
      books.filter((b) =>
        [b.title, b.author, b.isbn, b.category?.name]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [books, query],
  );
  const deleteBook = async () => {
    setBusy(true);
    try {
      await api.delete(`/books/${remove._id}`);
      setBooks((v) => v.filter((b) => b._id !== remove._id));
      setToast({ message: "Book deleted successfully" });
      setRemove(null);
    } catch (e) {
      setToast({ type: "error", message: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">LIBRARY / BOOKS</div>
          <h1>
            <BookOpen /> Books Catalogue
          </h1>
          <p>Browse and manage the books in your library.</p>
        </div>
        {staff && (
          <Link to="/books/new" className="btn btn-primary action-btn">
            <Plus size={17} /> Add New Book
          </Link>
        )}
      </div>
      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author, ISBN or category…"
          />
        </div>
        <span className="result-count">{filtered.length} books</span>
      </div>
      {loading ? (
        <div className="loading-state">Loading books…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={36} />
          <h5>No books found</h5>
          <p>
            {query
              ? "Try a different search term."
              : "There are no books in the catalogue yet."}
          </p>
        </div>
      ) : (
        <div className="book-grid">
          {filtered.map((book) => (
            <article className="book-card" key={book._id}>
              <div className="book-cover">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={`${book.title} cover`}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="cover-fallback">
                    <BookOpen size={34} />
                    <span>{book.title?.slice(0, 30)}</span>
                  </div>
                )}
              </div>
              <div className="book-card-body">
                <span className="category-pill">
                  {book.category?.name || "Uncategorized"}
                </span>
                <h3>{book.title}</h3>
                <p className="book-author">by {book.author}</p>
                <div className="availability">
                  <span
                    className={
                      book.availableCopies > 0
                        ? "available-dot"
                        : "unavailable-dot"
                    }
                  ></span>
                  {book.availableCopies > 0
                    ? `${book.availableCopies} Available`
                    : "Unavailable"}{" "}
                  <small>· {book.totalCopies} total</small>
                </div>
                <div className="book-card-actions">
                  <Link
                    to={`/books/${book._id}`}
                    className="btn btn-outline-primary btn-sm"
                  >
                    View Details
                  </Link>
                  {staff && (
                    <Link
                      to={`/books/${book._id}/edit`}
                      className="icon-btn"
                      title="Edit book"
                    >
                      <Pencil size={16} />
                    </Link>
                  )}
                  {admin && (
                    <button
                      className="icon-btn danger"
                      onClick={() => setRemove(book)}
                      title="Delete book"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
      {remove && (
        <ConfirmDialog
          title="Delete this book?"
          message={`“${remove.title}” will be permanently deleted.`}
          onCancel={() => setRemove(null)}
          onConfirm={deleteBook}
          busy={busy}
        />
      )}
    </>
  );
}

const emptyBook = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  description: "",
  publisher: "",
  publishedYear: "",
  totalCopies: 1,
  availableCopies: 1,
  coverImage: "",
};
export function BookFormPage({ edit = false }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(emptyBook);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(edit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/categories");
        setCategories(data.filter((c) => c.isActive));
        if (edit) {
          const b = (await api.get(`/books/${id}`)).data;
          setForm({
            ...emptyBook,
            ...b,
            category: b.category?._id || b.category,
            publishedYear: b.publishedYear || "",
            description: b.description || "",
            publisher: b.publisher || "",
            coverImage: b.coverImage || "",
          });
        }
      } catch (e) {
        setError(errorMessage(e, "Unable to load form data"));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, edit]);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = {
      title: form.title,
      author: form.author,
      isbn: form.isbn,
      category: form.category,
      description: form.description,
      publisher: form.publisher,
      publishedYear: form.publishedYear
        ? Number(form.publishedYear)
        : undefined,
      totalCopies: Number(form.totalCopies),
      availableCopies: Number(form.availableCopies),
      coverImage: form.coverImage || null,
    };
    try {
      if (edit) await api.put(`/books/${id}`, payload);
      else await api.post("/books", payload);
      nav(edit ? `/books/${id}` : "/books", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Unable to save book"));
    } finally {
      setBusy(false);
    }
  };
  if (loading) return <div className="loading-state">Loading book…</div>;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            LIBRARY / BOOKS / {edit ? "EDIT BOOK" : "ADD NEW BOOK"}
          </div>
          <h1>
            <BookOpen />
            {edit ? "Edit Book" : "Add New Book"}
          </h1>
          <p>
            {edit
              ? "Update the book details."
              : "Create a new book record for the library."}
          </p>
        </div>
      </div>
      <form className="form-card" onSubmit={submit}>
        <div className="form-grid">
          <div className="form-field">
            <label>
              Title <b>*</b>
            </label>
            <input
              className="form-control"
              required
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Enter book title"
            />
          </div>
          <div className="form-field">
            <label>
              Author <b>*</b>
            </label>
            <input
              className="form-control"
              required
              value={form.author}
              onChange={(e) => set("author", e.target.value)}
              placeholder="Enter author name"
            />
          </div>
          <div className="form-field">
            <label>
              ISBN <b>*</b>
            </label>
            <input
              className="form-control"
              required
              value={form.isbn}
              onChange={(e) => set("isbn", e.target.value)}
              placeholder="Enter ISBN"
            />
          </div>
          <div className="form-field">
            <label>
              Category <b>*</b>
            </label>
            <select
              className="form-select"
              required
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field full">
            <label>Description</label>
            <textarea
              className="form-control"
              rows="3"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Enter book description"
            />
          </div>
          <div className="form-field">
            <label>Publisher</label>
            <input
              className="form-control"
              value={form.publisher}
              onChange={(e) => set("publisher", e.target.value)}
              placeholder="Enter publisher name"
            />
          </div>
          <div className="form-field">
            <label>Published Year</label>
            <input
              className="form-control"
              type="number"
              min="1000"
              max={new Date().getFullYear()}
              value={form.publishedYear}
              onChange={(e) => set("publishedYear", e.target.value)}
              placeholder="e.g. 2020"
            />
          </div>
          <div className="form-field">
            <label>
              Total Copies <b>*</b>
            </label>
            <input
              className="form-control"
              type="number"
              min="1"
              required
              value={form.totalCopies}
              onChange={(e) => set("totalCopies", e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>
              Available Copies <b>*</b>
            </label>
            <input
              className="form-control"
              type="number"
              min="0"
              max={form.totalCopies}
              required
              value={form.availableCopies}
              onChange={(e) => set("availableCopies", e.target.value)}
            />
          </div>
          <div className="form-field full">
            <label>Cover Image URL</label>
            <input
              className="form-control"
              type="url"
              value={form.coverImage}
              onChange={(e) => set("coverImage", e.target.value)}
              placeholder="https://example.com/book-cover.jpg"
            />
          </div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="form-footer">
          <Link to={edit ? `/books/${id}` : "/books"} className="btn btn-light">
            Cancel
          </Link>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : edit ? "Update Book" : "Add Book"}
          </button>
        </div>
      </form>
    </>
  );
}
export function BookDetailsPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const staff = ["admin", "librarian"].includes(user?.role);
  const admin = user?.role === "admin";
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [studentId, setStudentId] = useState("");
  const [issueOpen, setIssueOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [remove, setRemove] = useState(false);
  useEffect(() => {
    api
      .get(`/books/${id}`)
      .then((r) => setBook(r.data))
      .catch((e) => setError(errorMessage(e, "Unable to load book")))
      .finally(() => setLoading(false));
  }, [id]);
  const issue = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/transactions/issue", { studentId, bookId: id });
      setToast({ message: "Book issued successfully" });
      setIssueOpen(false);
      setStudentId("");
      const { data } = await api.get(`/books/${id}`);
      setBook(data);
    } catch (e) {
      setToast({ type: "error", message: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };
  const del = async () => {
    setBusy(true);
    try {
      await api.delete(`/books/${id}`);
      nav("/books", { replace: true });
    } catch (e) {
      setToast({ type: "error", message: errorMessage(e) });
      setRemove(false);
    } finally {
      setBusy(false);
    }
  };
  if (loading)
    return <div className="loading-state">Loading book details…</div>;
  if (error || !book)
    return (
      <div className="empty-state">
        <h5>Book unavailable</h5>
        <p>{error || "Book not found."}</p>
        <Link to="/books" className="btn btn-primary">
          Back to Books
        </Link>
      </div>
    );
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">LIBRARY / BOOKS / BOOK DETAILS</div>
          <h1>
            <BookOpen /> Book Details
          </h1>
          <p>View complete information about this book.</p>
        </div>
      </div>
      <div className="detail-card">
        <div className="detail-cover">
          {book.coverImage ? (
            <img src={book.coverImage} alt={book.title} />
          ) : (
            <div className="cover-fallback">
              <BookOpen size={52} />
              <span>{book.title}</span>
            </div>
          )}
        </div>
        <div className="detail-main">
          <div className="detail-title-row">
            <div>
              <span className="category-pill">
                {book.category?.name || "Uncategorized"}
              </span>
              <h2>{book.title}</h2>
              <p className="book-author">by {book.author}</p>
            </div>
            <div className="detail-actions">
              {staff && (
                <Link
                  to={`/books/${id}/edit`}
                  className="btn btn-outline-primary btn-sm"
                >
                  <Pencil size={15} /> Edit Book
                </Link>
              )}
              {admin && (
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => setRemove(true)}
                >
                  <Trash2 size={15} /> Delete Book
                </button>
              )}
            </div>
          </div>
          <div className="detail-facts">
            <div>
              <Hash />
              <span>ISBN</span>
              <b>{book.isbn}</b>
            </div>
            <div>
              <Layers />
              <span>Category</span>
              <b>{book.category?.name || "—"}</b>
            </div>
            <div>
              <BookMarked />
              <span>Total Copies</span>
              <b>{book.totalCopies}</b>
            </div>
            <div>
              <BookOpen />
              <span>Available Copies</span>
              <b
                className={
                  book.availableCopies ? "text-success" : "text-danger"
                }
              >
                {book.availableCopies}
              </b>
            </div>
            <div>
              <UserRound />
              <span>Publisher</span>
              <b>{book.publisher || "—"}</b>
            </div>
            <div>
              <CalendarDays />
              <span>Published Year</span>
              <b>{book.publishedYear || "—"}</b>
            </div>
          </div>
          <div className="description-block">
            <h5>Description</h5>
            <p>{book.description || "No description provided."}</p>
          </div>
          {staff && (
            <div className="issue-panel">
              <div>
                <b>Issue this book</b>
                <small>Borrowing period: 14 days</small>
              </div>
              <button
                className="btn btn-primary"
                disabled={book.availableCopies < 1}
                onClick={() => setIssueOpen(true)}
              >
                Issue Book
              </button>
            </div>
          )}
          <Link to="/books" className="btn btn-light mt-3">
            <ArrowLeft size={16} /> Back to Books
          </Link>
        </div>
      </div>
      {issueOpen && (
        <div className="modal-backdrop-custom">
          <form className="confirm-card issue-modal" onSubmit={issue}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setIssueOpen(false)}
            >
              <X />
            </button>
            <h5>Issue Book</h5>
            <p>Enter the student ID to create a 14-day issue transaction.</p>
            <label className="form-label">Student MongoDB ID</label>
            <input
              className="form-control"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="Enter student ObjectId"
            />
            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => setIssueOpen(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" disabled={busy}>
                {busy ? "Issuing…" : "Confirm Issue"}
              </button>
            </div>
          </form>
        </div>
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
      {remove && (
        <ConfirmDialog
          title="Delete this book?"
          message={`“${book.title}” will be permanently deleted.`}
          onCancel={() => setRemove(false)}
          onConfirm={del}
          busy={busy}
        />
      )}
    </>
  );
}
