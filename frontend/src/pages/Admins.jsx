import { useState } from "react";
import { createAdmin, deleteAdmin } from "../api/adminApi";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { extractApiErrorMessage } from "../utils/error";

function Admins() {
  const { user } = useAuth();
  const [createForm, setCreateForm] = useState({ username: "", password: "" });
  const [deleteUsername, setDeleteUsername] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleCreateAdmin(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!createForm.username.trim() || !createForm.password) {
      setError("Username and password are required.");
      return;
    }

    setSubmitting(true);
    try {
      const msg = await createAdmin({
        username: createForm.username.trim(),
        password: createForm.password,
      });
      setSuccess(
        typeof msg === "string" ? msg : `Admin "${createForm.username.trim()}" created.`
      );
      setCreateForm({ username: "", password: "" });
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to create admin.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteAdmin(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const target = deleteUsername.trim();
    if (!target) {
      setError("Username is required.");
      return;
    }

    if (target === user?.username) {
      setError("You cannot delete your own currently active admin account.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete admin "${target}"?`
    );
    if (!confirmed) return;

    setSubmitting(true);
    try {
      const msg = await deleteAdmin(target);
      setSuccess(typeof msg === "string" ? msg : `Admin "${target}" deleted.`);
      setDeleteUsername("");
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to delete admin.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Admin Accounts</h2>
          <p>Create or remove administrator accounts.</p>
        </div>
      </div>

      <StatusBanner
        error={error}
        success={success}
        onDismiss={(type) => (type === "error" ? setError("") : setSuccess(""))}
      />

      <div className="dashboard-grid">
        <div className="panel">
          <h3>Create Administrator</h3>
          <form className="modal-form" onSubmit={handleCreateAdmin}>
            <label>Username</label>
            <input
              placeholder="New admin username"
              value={createForm.username}
              onChange={(e) =>
                setCreateForm({ ...createForm, username: e.target.value })
              }
              disabled={submitting}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Password"
              value={createForm.password}
              onChange={(e) =>
                setCreateForm({ ...createForm, password: e.target.value })
              }
              disabled={submitting}
              required
            />

            <button
              className="primary-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Admin"}
            </button>
          </form>
        </div>

        <div className="panel">
          <h3>Delete Administrator</h3>
          <form className="modal-form" onSubmit={handleDeleteAdmin}>
            <label>Admin Username</label>
            <input
              placeholder="Username to delete"
              value={deleteUsername}
              onChange={(e) => setDeleteUsername(e.target.value)}
              disabled={submitting}
              required
            />

            <button
              className="danger-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Deleting..." : "Delete Admin"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Admins;
