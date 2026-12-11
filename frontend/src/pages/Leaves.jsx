import { useCallback, useEffect, useState } from "react";
import {
  applyLeave,
  approveLeave,
  cancelLeave,
  getAllLeaves,
  getMyLeaves,
  getPendingLeaves,
  rejectLeave,
} from "../api/leaveApi";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { extractApiErrorMessage } from "../utils/error";

function Leaves() {
  const { isAdmin } = useAuth();

  const [leaveList, setLeaveList] = useState([]);
  const [filterMode, setFilterMode] = useState("ALL"); // ALL | PENDING
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Admin review modal state
  const [reviewTarget, setReviewTarget] = useState(null); // { leave, action: 'APPROVE' | 'REJECT' }
  const [remark, setRemark] = useState("");

  // Employee apply form state
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applyForm, setApplyForm] = useState({
    leaveType: "CASUAL",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (isAdmin) {
        const data =
          filterMode === "PENDING"
            ? await getPendingLeaves()
            : await getAllLeaves();
        setLeaveList(data || []);
      } else {
        const data = await getMyLeaves();
        setLeaveList(data || []);
      }
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to load leaves.")
      );
    } finally {
      setLoading(false);
    }
  }, [filterMode, isAdmin]);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  function openReviewModal(leave, action) {
    setReviewTarget({ leave, action });
    setRemark("");
    setError("");
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    if (!reviewTarget) return;
    setError("");
    setSuccess("");

    const trimmedRemark = remark.trim();
    if (reviewTarget.action === "REJECT" && !trimmedRemark) {
      setError("Rejection reason is required.");
      return;
    }

    setSubmitting(true);
    try {
      if (reviewTarget.action === "APPROVE") {
        await approveLeave(reviewTarget.leave.id, trimmedRemark || undefined);
        setSuccess(`Leave request #${reviewTarget.leave.id} approved.`);
      } else {
        await rejectLeave(reviewTarget.leave.id, trimmedRemark);
        setSuccess(`Leave request #${reviewTarget.leave.id} rejected.`);
      }
      setReviewTarget(null);
      setRemark("");
      await loadLeaves();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to update leave request.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApplyLeave(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!applyForm.startDate || !applyForm.endDate) {
      setError("Start date and end date are required.");
      return;
    }
    if (applyForm.endDate < applyForm.startDate) {
      setError("End date cannot be before start date.");
      return;
    }
    if (!applyForm.reason.trim()) {
      setError("Leave reason is required.");
      return;
    }

    setSubmitting(true);
    try {
      await applyLeave({
        leaveType: applyForm.leaveType,
        startDate: applyForm.startDate,
        endDate: applyForm.endDate,
        reason: applyForm.reason.trim(),
      });
      setSuccess("Leave request submitted successfully.");
      setApplyForm({
        leaveType: "CASUAL",
        startDate: "",
        endDate: "",
        reason: "",
      });
      setShowApplyForm(false);
      await loadLeaves();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to submit leave request.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelLeave(leaveId) {
    const confirmed = window.confirm("Cancel this pending leave request?");
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await cancelLeave(leaveId);
      setSuccess(`Leave request #${leaveId} cancelled.`);
      await loadLeaves();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to cancel leave request.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>{isAdmin ? "Leave Management" : "My Leave Requests"}</h2>
          <p>
            {isAdmin
              ? "Review and manage employee leave requests."
              : "Apply for leave and track your request status."}
          </p>
        </div>

        <div className="action-buttons">
          {isAdmin ? (
            <>
              <button
                className={
                  filterMode === "ALL" ? "primary-button" : "secondary-button"
                }
                onClick={() => setFilterMode("ALL")}
                disabled={loading}
              >
                All Leaves
              </button>
              <button
                className={
                  filterMode === "PENDING" ? "primary-button" : "secondary-button"
                }
                onClick={() => setFilterMode("PENDING")}
                disabled={loading}
              >
                Pending Only
              </button>
            </>
          ) : (
            <button
              className="primary-button"
              onClick={() => setShowApplyForm(!showApplyForm)}
              disabled={submitting}
            >
              {showApplyForm ? "Close Form" : "+ Apply Leave"}
            </button>
          )}
        </div>
      </div>

      <StatusBanner
        error={error}
        success={success}
        onDismiss={(type) => (type === "error" ? setError("") : setSuccess(""))}
      />

      {!isAdmin && showApplyForm && (
        <form className="employee-form" onSubmit={handleApplyLeave}>
          <h3>Apply for Leave</h3>
          <select
            value={applyForm.leaveType}
            onChange={(e) =>
              setApplyForm({ ...applyForm, leaveType: e.target.value })
            }
            disabled={submitting}
          >
            <option value="CASUAL">CASUAL</option>
            <option value="SICK">SICK</option>
            <option value="EARNED">EARNED</option>
          </select>

          <input
            type="date"
            value={applyForm.startDate}
            onChange={(e) =>
              setApplyForm({ ...applyForm, startDate: e.target.value })
            }
            disabled={submitting}
            required
          />

          <input
            type="date"
            value={applyForm.endDate}
            onChange={(e) =>
              setApplyForm({ ...applyForm, endDate: e.target.value })
            }
            disabled={submitting}
            required
          />

          <input
            placeholder="Reason for leave"
            value={applyForm.reason}
            onChange={(e) =>
              setApplyForm({ ...applyForm, reason: e.target.value })
            }
            disabled={submitting}
            required
          />

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      )}

      <div className="panel">
        {loading ? (
          <div className="loading-state">Loading leave requests...</div>
        ) : (
          <table>
            <thead>
              <tr>
                {isAdmin && <th>Employee</th>}
                <th>Leave Type</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Admin Remark</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {leaveList.map((leave) => (
                <tr key={leave.id}>
                  {isAdmin && <td>{leave.employee?.name || "-"}</td>}
                  <td>{leave.leaveType}</td>
                  <td>{leave.startDate}</td>
                  <td>{leave.endDate}</td>
                  <td>{leave.reason}</td>
                  <td>
                    <span className={`status ${(leave.status || "").toLowerCase()}`}>
                      {leave.status}
                    </span>
                  </td>
                  <td>{leave.adminRemark || "-"}</td>
                  <td>
                    {isAdmin ? (
                      leave.status === "PENDING" ? (
                        <div className="action-buttons">
                          <button
                            className="approve-button"
                            onClick={() => openReviewModal(leave, "APPROVE")}
                            disabled={submitting}
                          >
                            Approve
                          </button>

                          <button
                            className="reject-button"
                            onClick={() => openReviewModal(leave, "REJECT")}
                            disabled={submitting}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        "Completed"
                      )
                    ) : leave.status === "PENDING" ? (
                      <button
                        className="reject-button"
                        onClick={() => handleCancelLeave(leave.id)}
                        disabled={submitting}
                      >
                        Cancel
                      </button>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}

              {leaveList.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? "8" : "7"}>No leave requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {reviewTarget && (
        <div className="modal-backdrop" onClick={() => setReviewTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {reviewTarget.action === "APPROVE"
                  ? "Approve Leave Request"
                  : "Reject Leave Request"}
              </h3>
              <button
                className="modal-close"
                onClick={() => setReviewTarget(null)}
              >
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSubmitReview}>
              <p className="modal-subtitle">
                Employee: <strong>{reviewTarget.leave.employee?.name}</strong> (
                {reviewTarget.leave.startDate} to {reviewTarget.leave.endDate})
              </p>

              <label>
                {reviewTarget.action === "REJECT"
                  ? "Rejection Reason (Required)"
                  : "Admin Remark (Optional)"}
              </label>
              <input
                placeholder={
                  reviewTarget.action === "REJECT"
                    ? "Enter reason for rejection..."
                    : "Optional approval note..."
                }
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                disabled={submitting}
                required={reviewTarget.action === "REJECT"}
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setReviewTarget(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={
                    reviewTarget.action === "APPROVE"
                      ? "primary-button"
                      : "danger-button"
                  }
                  disabled={submitting}
                >
                  {submitting
                    ? "Processing..."
                    : reviewTarget.action === "APPROVE"
                      ? "Confirm Approval"
                      : "Confirm Rejection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Leaves;
