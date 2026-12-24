import React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Search,
  RotateCcw,
  BookOpen,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";
import api, { errorMessage } from "../api/client";
import Toast from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";
function statusOf(t) {
  if (t.status === "returned") return "returned";
  if (
    t.status === "overdue" ||
    (t.status === "issued" && t.dueDate && new Date(t.dueDate) < new Date())
  )
    return "overdue";
  return "issued";
}
export default function TransactionsPage({ mine = false }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [toast, setToast] = useState(null);
  const [returning, setReturning] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    try {
      const { data } = await api.get(
        mine ? "/transactions/my" : "/transactions",
      );
      setRows(mine ? data : data.transactions || []);
    } catch (e) {
      setToast({
        type: "error",
        message: errorMessage(e, "Unable to load transactions"),
      });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [mine]);
  const filtered = useMemo(
    () =>
      rows.filter((t) => {
        const status = statusOf(t);
        const q = [
          t.student?.name,
          t.student?.email,
          t.book?.title,
          t.book?.author,
          t.book?.isbn,
        ]
          .join(" ")
          .toLowerCase();
        return (
          (!query || q.includes(query.toLowerCase())) &&
          (filter === "all" || status === filter)
        );
      }),
    [rows, query, filter],
  );
  const counts = {
    total: rows.length,
    returned: rows.filter((t) => statusOf(t) === "returned").length,
    issued: rows.filter((t) => statusOf(t) === "issued").length,
    overdue: rows.filter((t) => statusOf(t) === "overdue").length,
  };
  const doReturn = async () => {
    setBusy(true);
    try {
      await api.put(`/transactions/${returning._id}/return`);
      setReturning(null);
      setToast({ message: "Book returned successfully" });
      await load();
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
          <div className="eyebrow">
            LIBRARY / {mine ? "MY TRANSACTIONS" : "TRANSACTIONS"}
          </div>
          <h1>
            <ArrowLeftRight />
            {mine ? "My Transactions" : "All Transactions"}
          </h1>
          <p>
            {mine
              ? "View your issued books and return status."
              : "View and manage all book transactions."}
          </p>
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon blue">
            <BookOpen />
          </span>
          <div>
            <small>{mine ? "My Transactions" : "Total Transactions"}</small>
            <b>{counts.total}</b>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon green">
            <CheckCircle2 />
          </span>
          <div>
            <small>Returned</small>
            <b>{counts.returned}</b>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon purple">
            <Clock3 />
          </span>
          <div>
            <small>Issued</small>
            <b>{counts.issued}</b>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon red">
            <AlertCircle />
          </span>
          <div>
            <small>Overdue</small>
            <b>{counts.overdue}</b>
          </div>
        </div>
      </div>
      <div className="table-card">
        <div className="table-card-head transaction-tools">
          <div>
            <b>Transaction Records</b>
            <small>{filtered.length} records</small>
          </div>
          <div className="transaction-filters">
            <div className="search-box compact">
              <Search size={16} />
              <input
                placeholder="Search transactions…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="issued">Issued</option>
              <option value="returned">Returned</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>
        {loading ? (
          <div className="loading-state">Loading transactions…</div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle data-table transaction-table">
              <thead>
                <tr>
                  <th>#</th>
                  {!mine && <th>Student</th>}
                  <th>Book (Title & Author)</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  {!mine && <th className="text-end">Action</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, i) => {
                  const status = statusOf(t);
                  return (
                    <tr key={t._id}>
                      <td>{i + 1}</td>
                      {!mine && (
                        <td>
                          <b>{t.student?.name || "—"}</b>
                          <small className="table-sub">
                            {t.student?.email || ""}
                          </small>
                        </td>
                      )}
                      <td>
                        <div className="book-cell">
                          <span className="mini-cover">
                            <BookOpen size={17} />
                          </span>
                          <span>
                            <b>{t.book?.title || "Deleted book"}</b>
                            <small className="table-sub">
                              {t.book?.author || ""}
                            </small>
                          </span>
                        </div>
                      </td>
                      <td>
                        {t.issueDate
                          ? new Date(t.issueDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td>
                        {t.dueDate
                          ? new Date(t.dueDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td>
                        {t.returnDate
                          ? new Date(t.returnDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td>
                        <span className={`status-badge ${status}`}>
                          {status[0].toUpperCase() + status.slice(1)}
                        </span>
                      </td>
                      {!mine && (
                        <td className="text-end">
                          {status !== "returned" && (
                            <button
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => setReturning(t)}
                            >
                              <RotateCcw size={14} /> Return Book
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="empty-inline">
                No transactions match your search.
              </div>
            )}
          </div>
        )}
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
      {returning && (
        <ConfirmDialog
          title="Confirm book return?"
          message={`Mark “${returning.book?.title || "this book"}” as returned? Available copies will be increased.`}
          onCancel={() => setReturning(null)}
          onConfirm={doReturn}
          busy={busy}
        />
      )}
    </>
  );
}
