import { useCallback, useEffect, useState } from "react";
import {
  addDepartment,
  deleteDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
} from "../api/departmentApi";
import { getEmployeesByDepartment } from "../api/employeeApi";
import StatusBanner from "../components/StatusBanner";
import { extractApiErrorMessage } from "../utils/error";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [departmentName, setDepartmentName] = useState("");

  const [editingDept, setEditingDept] = useState(null);
  const [editName, setEditName] = useState("");

  const [selectedDept, setSelectedDept] = useState(null);
  const [deptEmployees, setDeptEmployees] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllDepartments();
      setDepartments(data || []);
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to load departments.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  async function handleAddDepartment(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!departmentName.trim()) {
      setError("Department name is required.");
      return;
    }

    setSubmitting(true);
    try {
      await addDepartment({ departmentName: departmentName.trim() });
      setSuccess(`Department "${departmentName.trim()}" added successfully.`);
      setDepartmentName("");
      setShowForm(false);
      await loadDepartments();
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to add department.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  function openEditModal(dept) {
    setEditingDept(dept);
    setEditName(dept.departmentName || "");
    setError("");
  }

  async function handleUpdateDepartment(e) {
    e.preventDefault();
    if (!editingDept) return;
    setError("");
    setSuccess("");

    if (!editName.trim()) {
      setError("Department name is required.");
      return;
    }

    setSubmitting(true);
    try {
      await updateDepartment(editingDept.departmentId, {
        departmentName: editName.trim(),
      });
      setSuccess(`Department updated to "${editName.trim()}".`);
      setEditingDept(null);
      await loadDepartments();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to update department.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteDepartment(dept) {
    const confirmed = window.confirm(
      `Delete department "${dept.departmentName}"? Note: departments with assigned employees cannot be deleted.`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await deleteDepartment(dept.departmentId);
      setSuccess(`Department "${dept.departmentName}" deleted.`);
      if (selectedDept?.departmentId === dept.departmentId) {
        setSelectedDept(null);
      }
      await loadDepartments();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(
            err,
            "Failed to delete department. Ensure no employees are assigned to it."
          )
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleViewDepartment(dept) {
    setDetailLoading(true);
    setError("");
    try {
      const [freshDept, emps] = await Promise.all([
        getDepartmentById(dept.departmentId),
        getEmployeesByDepartment(dept.departmentName),
      ]);
      setSelectedDept(freshDept || dept);
      setDeptEmployees(emps || []);
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to load department details.")
      );
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Departments</h2>
          <p>View and manage all departments in your organization.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(!showForm)}
          disabled={submitting}
        >
          {showForm ? "Close Form" : "+ Add Department"}
        </button>
      </div>

      <StatusBanner
        error={error}
        success={success}
        onDismiss={(type) => (type === "error" ? setError("") : setSuccess(""))}
      />

      {showForm && (
        <form className="employee-form" onSubmit={handleAddDepartment}>
          <h3>Add New Department</h3>
          <input
            placeholder="Department Name"
            value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
            disabled={submitting}
            required
          />
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Save Department"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="panel loading-panel">Loading departments...</div>
      ) : departments.length === 0 ? (
        <div className="panel">No departments found. Create one to get started.</div>
      ) : (
        <div className="department-grid">
          {departments.map((department) => (
            <div
              className="panel department-card"
              key={department.departmentId}
            >
              <div className="department-icon">▤</div>
              <h3>{department.departmentName}</h3>
              <p>{(department.employeeList || []).length} Employees</p>

              <div className="card-actions">
                <button
                  className="table-btn info"
                  onClick={() => handleViewDepartment(department)}
                  disabled={detailLoading || submitting}
                >
                  View
                </button>
                <button
                  className="table-btn edit"
                  onClick={() => openEditModal(department)}
                  disabled={submitting}
                >
                  Edit
                </button>
                <button
                  className="reject-button"
                  onClick={() => handleDeleteDepartment(department)}
                  disabled={submitting}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedDept && (
        <div className="modal-backdrop" onClick={() => setSelectedDept(null)}>
          <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedDept.departmentName} — Employees</h3>
              <button
                className="modal-close"
                onClick={() => setSelectedDept(null)}
              >
                ×
              </button>
            </div>

            {deptEmployees.length === 0 ? (
              <p>No employees assigned to this department.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Project</th>
                  </tr>
                </thead>
                <tbody>
                  {deptEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td>{emp.id}</td>
                      <td>{emp.name}</td>
                      <td>{emp.email}</td>
                      <td>{emp.project?.projectName || "On Bench"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {editingDept && (
        <div className="modal-backdrop" onClick={() => setEditingDept(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Department</h3>
              <button
                className="modal-close"
                onClick={() => setEditingDept(null)}
              >
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleUpdateDepartment}>
              <label>Department Name</label>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                disabled={submitting}
                required
              />
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setEditingDept(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Update Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Departments;
