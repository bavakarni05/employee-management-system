import { useCallback, useEffect, useState } from "react";
import { getAllBenchEmployees, getBenchByEmployeeId } from "../api/benchApi";
import { getAllDepartments } from "../api/departmentApi";
import { updateEmployeeAllocation } from "../api/employeeApi";
import { getAllProjects } from "../api/projectApi";
import StatusBanner from "../components/StatusBanner";
import { extractApiErrorMessage } from "../utils/error";
import { buildEmployeeDepartmentMap } from "../utils/mappers";

function Bench() {
  const [benchRecords, setBenchRecords] = useState([]);
  const [deptMap, setDeptMap] = useState(new Map());
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedBench, setSelectedBench] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const loadBench = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [benchData, deptData, projData] = await Promise.all([
        getAllBenchEmployees(),
        getAllDepartments(),
        getAllProjects(),
      ]);
      setBenchRecords(benchData || []);
      setDeptMap(buildEmployeeDepartmentMap(deptData || []));
      setProjects(projData || []);
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to load bench data.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBench();
  }, [loadBench]);

  async function handleInspectBench(employeeId) {
    setError("");
    try {
      const record = await getBenchByEmployeeId(employeeId);
      setSelectedBench(record);
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to fetch bench details.")
      );
    }
  }

  function openAssignModal(benchRecord) {
    setAssignTarget(benchRecord);
    setSelectedProjectId(projects[0] ? String(projects[0].projectId) : "");
    setError("");
  }

  async function handleAssignProject(e) {
    e.preventDefault();
    if (!assignTarget?.employee?.id || !selectedProjectId) {
      setError("Please select a project.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      await updateEmployeeAllocation(assignTarget.employee.id, {
        allocationType: "PROJECT",
        projectId: Number(selectedProjectId),
      });
      setSuccess(
        `"${assignTarget.employee.name}" has been assigned to the selected project.`
      );
      setAssignTarget(null);
      await loadBench();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to assign project.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Bench Management</h2>
          <p>Employees currently available for project allocation.</p>
        </div>
        <button
          className="secondary-button"
          onClick={loadBench}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <StatusBanner
        error={error}
        success={success}
        onDismiss={(type) => (type === "error" ? setError("") : setSuccess(""))}
      />

      <div className="panel">
        <h3>Employees on Bench</h3>

        {loading ? (
          <div className="loading-state">Loading bench records...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Bench Date</th>
                <th>Bench Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {benchRecords.map((record) => {
                const emp = record.employee || {};
                const dept = deptMap.get(emp.id);
                return (
                  <tr key={record.benchId}>
                    <td>{emp.id}</td>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{dept?.departmentName || "Unassigned"}</td>
                    <td>{record.benchDate || "-"}</td>
                    <td>
                      <span className="status bench">
                        {record.status || "ON_BENCH"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="table-btn info"
                          onClick={() => handleInspectBench(emp.id)}
                          disabled={submitting}
                        >
                          Details
                        </button>
                        <button
                          className="approve-button"
                          onClick={() => openAssignModal(record)}
                          disabled={submitting || projects.length === 0}
                        >
                          Assign Project
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {benchRecords.length === 0 && (
                <tr>
                  <td colSpan="7">No employees are currently on bench.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {selectedBench && (
        <div className="modal-backdrop" onClick={() => setSelectedBench(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Bench Record #{selectedBench.benchId}</h3>
              <button
                className="modal-close"
                onClick={() => setSelectedBench(null)}
              >
                ×
              </button>
            </div>
            <div className="detail-list">
              <div className="summary-item">
                <span>Employee ID</span>
                <strong>{selectedBench.employee?.id}</strong>
              </div>
              <div className="summary-item">
                <span>Employee Name</span>
                <strong>{selectedBench.employee?.name}</strong>
              </div>
              <div className="summary-item">
                <span>Email</span>
                <strong>{selectedBench.employee?.email}</strong>
              </div>
              <div className="summary-item">
                <span>Department</span>
                <strong>
                  {deptMap.get(selectedBench.employee?.id)?.departmentName ||
                    "Unassigned"}
                </strong>
              </div>
              <div className="summary-item">
                <span>Bench Date</span>
                <strong>{selectedBench.benchDate || "-"}</strong>
              </div>
              <div className="summary-item">
                <span>Status</span>
                <strong>{selectedBench.status}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {assignTarget && (
        <div className="modal-backdrop" onClick={() => setAssignTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Assign Project — {assignTarget.employee?.name}</h3>
              <button
                className="modal-close"
                onClick={() => setAssignTarget(null)}
              >
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleAssignProject}>
              <label>Select Project</label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                disabled={submitting}
                required
              >
                <option value="">Choose a project</option>
                {projects.map((proj) => (
                  <option key={proj.projectId} value={proj.projectId}>
                    {proj.projectName} ({proj.status})
                  </option>
                ))}
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setAssignTarget(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Assigning..." : "Assign Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Bench;
