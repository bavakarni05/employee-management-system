import { useCallback, useEffect, useState } from "react";
import { changePassword, getMyProfile } from "../api/employeeApi";
import StatusBanner from "../components/StatusBanner";
import { extractApiErrorMessage } from "../utils/error";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyProfile();
      setProfile(data);
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to load profile.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleChangePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!passwordForm.currentPassword) {
      setError("Current password is required.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setSuccess("Password changed successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to change password.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>My Profile</h2>
          <p>View your employee information and update your password.</p>
        </div>
      </div>

      <StatusBanner
        error={error}
        success={success}
        onDismiss={(type) => (type === "error" ? setError("") : setSuccess(""))}
      />

      {loading ? (
        <div className="panel loading-panel">Loading your profile...</div>
      ) : (
        <div className="dashboard-grid">
          <div className="panel">
            <h3>Employee Information</h3>
            {profile ? (
              <div className="detail-list">
                <div className="summary-item">
                  <span>Employee ID</span>
                  <strong>{profile.id}</strong>
                </div>
                <div className="summary-item">
                  <span>Name</span>
                  <strong>{profile.name}</strong>
                </div>
                <div className="summary-item">
                  <span>Email</span>
                  <strong>{profile.email}</strong>
                </div>
                <div className="summary-item">
                  <span>Username</span>
                  <strong>{profile.user?.username || "-"}</strong>
                </div>
                <div className="summary-item">
                  <span>Role</span>
                  <strong>{profile.user?.role || "EMPLOYEE"}</strong>
                </div>
                <div className="summary-item">
                  <span>Allocation</span>
                  <span
                    className={`status ${profile.project ? "project" : "bench"}`}
                  >
                    {profile.project ? "PROJECT" : "BENCH"}
                  </span>
                </div>
                <div className="summary-item">
                  <span>Assigned Project</span>
                  <strong>{profile.project?.projectName || "On Bench"}</strong>
                </div>
              </div>
            ) : (
              <p>Profile details unavailable.</p>
            )}
          </div>

          <div className="panel">
            <h3>Change Password</h3>
            <form className="modal-form" onSubmit={handleChangePassword}>
              <label>Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: e.target.value,
                  })
                }
                disabled={submitting}
                required
              />

              <label>New Password (min 8 chars)</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: e.target.value,
                  })
                }
                disabled={submitting}
                required
              />

              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: e.target.value,
                  })
                }
                disabled={submitting}
                required
              />

              <button
                className="primary-button"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
