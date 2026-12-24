import React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Tags, Plus, Pencil, Trash2, ArrowLeft } from "lucide-react";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import Toast from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";
export function CategoriesPage() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const staff = ["admin", "librarian"].includes(user?.role);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    try {
      setItems((await api.get("/categories")).data);
    } catch (e) {
      setToast({ type: "error", message: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const del = async () => {
    setBusy(true);
    try {
      await api.delete(`/categories/${remove._id}`);
      setItems((x) => x.filter((c) => c._id !== remove._id));
      setRemove(null);
      setToast({ message: "Category deleted" });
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
          <div className="eyebrow">LIBRARY / CATEGORIES</div>
          <h1>
            <Tags /> Categories
          </h1>
          <p>Manage book categories in the library.</p>
        </div>
        {staff && (
          <Link to="/categories/new" className="btn btn-primary action-btn">
            <Plus size={17} /> Add Category
          </Link>
        )}
      </div>
      <div className="table-card">
        <div className="table-card-head">
          <div>
            <b>All Categories</b>
            <small>{items.length} categories in the system</small>
          </div>
        </div>
        {loading ? (
          <div className="loading-state">Loading categories…</div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Created At</th>
                  {staff && <th className="text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((c, i) => (
                  <tr key={c._id}>
                    <td>{i + 1}</td>
                    <td className="fw-semibold">{c.name}</td>
                    <td className="muted-cell description-cell">
                      {c.description || "—"}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${c.isActive ? "returned" : "inactive"}`}
                      >
                        {c.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                    {staff && (
                      <td className="text-end">
                        <div className="table-actions">
                          {admin && (
                            <Link
                              to={`/categories/${c._id}/edit`}
                              className="icon-btn"
                              title="Edit category"
                            >
                              <Pencil size={16} />
                            </Link>
                          )}
                          {admin && (
                            <button
                              className="icon-btn danger"
                              onClick={() => setRemove(c)}
                              title="Delete category"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {items.length === 0 && (
              <div className="empty-inline">No categories found.</div>
            )}
          </div>
        )}
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
      {remove && (
        <ConfirmDialog
          title="Delete category?"
          message={`“${remove.name}” will be permanently deleted.`}
          onCancel={() => setRemove(null)}
          onConfirm={del}
          busy={busy}
        />
      )}
    </>
  );
}
const blank = { name: "", description: "", isActive: true };
export function CategoryFormPage({ edit = false }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(edit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (edit)
      api
        .get(`/categories/${id}`)
        .then((r) => setForm({ ...blank, ...r.data }))
        .catch((e) => setError(errorMessage(e)))
        .finally(() => setLoading(false));
  }, [id, edit]);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        name: form.name,
        description: form.description || "",
        isActive: !!form.isActive,
      };
      if (edit) await api.put(`/categories/${id}`, payload);
      else await api.post("/categories", payload);
      nav("/categories", { replace: true });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  if (loading) return <div className="loading-state">Loading category…</div>;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            LIBRARY / CATEGORIES / {edit ? "EDIT CATEGORY" : "ADD CATEGORY"}
          </div>
          <h1>
            <Tags />
            {edit ? "Edit Category" : "Add New Category"}
          </h1>
          <p>
            {edit
              ? "Update the category information."
              : "Create a new book category for the library."}
          </p>
        </div>
      </div>
      <form className="form-card narrow-form" onSubmit={submit}>
        <div className="form-field">
          <label>
            Category Name <b>*</b>
          </label>
          <input
            className="form-control"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Enter category name"
          />
        </div>
        <div className="form-field mt-3">
          <label>Description</label>
          <textarea
            className="form-control"
            rows="4"
            value={form.description || ""}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Enter category description"
          />
        </div>
        <div className="status-toggle-row">
          <div>
            <b>Status</b>
            <small>Category will be available for books.</small>
          </div>
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={!!form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <label className="form-check-label">
              {form.isActive ? "Active" : "Inactive"}
            </label>
          </div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <div className="form-footer">
          <Link to="/categories" className="btn btn-light">
            <ArrowLeft size={15} /> Cancel
          </Link>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : edit ? "Update Category" : "Add Category"}
          </button>
        </div>
      </form>
    </>
  );
}
