import { useCallback, useEffect, useMemo, useState } from "react";
import { getBenchByEmployeeId } from "../api/benchApi";
import { getAllDepartments } from "../api/departmentApi";
import {
  addEmployee,
  deleteEmployee,
  getAllEmployees,
  getEmployeeById,
  getEmployeesByDepartment,
  getEmployeesByPage,
  updateEmployee,
  updateEmployeeAllocation,
} from "../api/employeeApi";
import { getAllProjects } from "../api/projectApi";
import StatusBanner from "../components/StatusBanner";
import { extractApiErrorMessage } from "../utils/error";
import { enrichEmployees } from "../utils/mappers";

const INITIAL_CREATE_FORM = {
  name: "",
  email: "",
  departmentId: "",
  username: "",
  password: "",
  allocationType: "BENCH",
  projectId: "",
};

function Employees() {
  const [employeeList, setEmployeeList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters, search, sorting, and pagination
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [allocationFilter, setAllocationFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("id_asc");
  const [viewMode, setViewMode] = useState("PAGINATED"); // PAGINATED | ALL
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Forms / Modals
  const [showAddForm, setShowAddForm] = useState(false);
  const [createForm, setCreateForm] = useState(INITIAL_CREATE_FORM);

  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", departmentId: "" });

  const [allocatingEmployee, setAllocatingEmployee] = useState(null);
  const [allocationForm, setAllocationForm] = useState({
    allocationType: "BENCH",
    projectId: "",
  });

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedBenchInfo, setSelectedBenchInfo] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadReferenceData = useCallback(async () => {
    const [deptData, projData] = await Promise.all([
      getAllDepartments(),
      getAllProjects(),
    ]);
    setDepartments(deptData || []);
    setProjects(projData || []);
    return { deptData: deptData || [], projData: projData || [] };
  }, []);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { deptData } = await loadReferenceData();

      // Use backend department endpoint when filtering by department without text search
      if (departmentFilter !== "ALL" && !search.trim()) {
        const deptEmployees = await getEmployeesByDepartment(departmentFilter);
        const enriched = enrichEmployees(deptEmployees || [], deptData);
        setEmployeeList(enriched);
        setTotalPages(1);
        setTotalElements(enriched.length);
      } else if (
        viewMode === "PAGINATED" &&
        !search.trim() &&
        allocationFilter === "ALL" &&
        departmentFilter === "ALL"
      ) {
        const pageData = await getEmployeesByPage(page, pageSize);
        const content = pageData?.content || [];
        const enriched = enrichEmployees(content, deptData);
        setEmployeeList(enriched);
        setTotalPages(Math.max(pageData?.totalPages || 1, 1));
        setTotalElements(pageData?.totalElements ?? enriched.length);
      } else {
        const allData = await getAllEmployees();
        const enriched = enrichEmployees(allData || [], deptData);
        setEmployeeList(enriched);
        setTotalPages(1);
        setTotalElements(enriched.length);
      }
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to load employees.")
      );
    } finally {
      setLoading(false);
    }
  }, [allocationFilter, departmentFilter, loadReferenceData, page, pageSize, search, viewMode]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const effectiveCreateDepartmentId =
    createForm.departmentId ||
    (departments[0] ? String(departments[0].departmentId) : "");

  const displayedEmployees = useMemo(() => {
    let list = [...employeeList];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (emp) =>
          (emp.name || "").toLowerCase().includes(q) ||
          (emp.email || "").toLowerCase().includes(q) ||
          (emp.user?.username || "").toLowerCase().includes(q)
      );
    }

    if (departmentFilter !== "ALL") {
      list = list.filter((emp) => emp.departmentName === departmentFilter);
    }

    if (allocationFilter !== "ALL") {
      list = list.filter((emp) => emp.allocationType === allocationFilter);
    }

    list.sort((a, b) => {
      switch (sortBy) {
        case "id_desc":
          return b.id - a.id;
        case "name_asc":
          return (a.name || "").localeCompare(b.name || "");
        case "name_desc":
          return (b.name || "").localeCompare(a.name || "");
        case "email_asc":
          return (a.email || "").localeCompare(b.email || "");
        case "id_asc":
        default:
          return a.id - b.id;
      }
    });

    return list;
  }, [allocationFilter, departmentFilter, employeeList, search, sortBy]);

  async function handleAddEmployee(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!createForm.name.trim()) {
      setError("Employee name is required.");
      return;
    }
    if (!createForm.email.trim()) {
      setError("Employee email is required.");
      return;
    }
    if (!effectiveCreateDepartmentId || Number(effectiveCreateDepartmentId) <= 0) {
      setError("Please select a valid department.");
      return;
    }
    if (createForm.username.trim().length < 4 || createForm.username.trim().length > 30) {
      setError("Username must be between 4 and 30 characters.");
      return;
    }
    if (createForm.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (createForm.allocationType === "PROJECT" && !createForm.projectId) {
      setError("Please select a project for PROJECT allocation.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        departmentId: Number(effectiveCreateDepartmentId),
        username: createForm.username.trim(),
        password: createForm.password,
        allocationType: createForm.allocationType,
        projectId:
          createForm.allocationType === "PROJECT"
            ? Number(createForm.projectId)
            : null,
      };

      await addEmployee(payload);
      setSuccess(`Employee "${payload.name}" added successfully.`);
      setCreateForm({
        ...INITIAL_CREATE_FORM,
        departmentId: departments[0] ? String(departments[0].departmentId) : "",
      });
      setShowAddForm(false);
      await loadEmployees();
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to add employee.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  function openEditModal(emp) {
    setEditingEmployee(emp);
    setEditForm({
      name: emp.name || "",
      email: emp.email || "",
      departmentId: emp.departmentId
        ? String(emp.departmentId)
        : departments[0]
          ? String(departments[0].departmentId)
          : "",
    });
    setError("");
  }

  async function handleUpdateEmployee(e) {
    e.preventDefault();
    if (!editingEmployee) return;
    setError("");
    setSuccess("");

    if (!editForm.name.trim() || !editForm.email.trim() || !editForm.departmentId) {
      setError("Name, email, and department are required.");
      return;
    }

    setSubmitting(true);
    try {
      await updateEmployee(
        editingEmployee.id,
        {
          name: editForm.name.trim(),
          email: editForm.email.trim(),
        },
        Number(editForm.departmentId)
      );
      setSuccess(`Employee "${editForm.name.trim()}" updated successfully.`);
      setEditingEmployee(null);
      await loadEmployees();
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to update employee.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  function openAllocationModal(emp) {
    setAllocatingEmployee(emp);
    setAllocationForm({
      allocationType: emp.allocationType || "BENCH",
      projectId: emp.projectId ? String(emp.projectId) : "",
    });
    setError("");
  }

  async function handleUpdateAllocation(e) {
    e.preventDefault();
    if (!allocatingEmployee) return;
    setError("");
    setSuccess("");

    if (allocationForm.allocationType === "PROJECT" && !allocationForm.projectId) {
      setError("Please select a project for PROJECT allocation.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        allocationType: allocationForm.allocationType,
        projectId:
          allocationForm.allocationType === "PROJECT"
            ? Number(allocationForm.projectId)
            : null,
      };
      await updateEmployeeAllocation(allocatingEmployee.id, payload);
      setSuccess(
        `Allocation updated to ${payload.allocationType} for "${allocatingEmployee.name}".`
      );
      setAllocatingEmployee(null);
      await loadEmployees();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to update employee allocation.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteEmployee(emp) {
    const confirmed = window.confirm(
      `Are you sure you want to delete employee "${emp.name}"?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await deleteEmployee(emp.id);
      setSuccess(`Employee "${emp.name}" deleted successfully.`);
      if (selectedEmployee?.id === emp.id) {
        setSelectedEmployee(null);
      }
      await loadEmployees();
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to delete employee.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleViewDetails(emp) {
    setDetailLoading(true);
    setSelectedBenchInfo(null);
    setError("");
    try {
      const freshEmp = await getEmployeeById(emp.id);
      const [enriched] = enrichEmployees([freshEmp || emp], departments);
      setSelectedEmployee(enriched);

      if (enriched.allocationType === "BENCH") {
        try {
          const bench = await getBenchByEmployeeId(enriched.id);
          setSelectedBenchInfo(bench);
        } catch {
          setSelectedBenchInfo(null);
        }
      }
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to load employee details.")
      );
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Employee Management</h2>
          <p>Manage your organization&apos;s employees, departments, and allocations.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowAddForm(!showAddForm)}
          disabled={submitting}
        >
          {showAddForm ? "Close Form" : "+ Add Employee"}
        </button>
      </div>

      <StatusBanner
        error={error}
        success={success}
        onDismiss={(type) => (type === "error" ? setError("") : setSuccess(""))}
      />

      {showAddForm && (
        <form className="employee-form" onSubmit={handleAddEmployee}>
          <h3>Add New Employee</h3>

          <input
            placeholder="Employee Name"
            value={createForm.name}
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            disabled={submitting}
            required
          />

          <input
            type="email"
            placeholder="Email Address"
            value={createForm.email}
            onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
            disabled={submitting}
            required
          />

          <select
            value={effectiveCreateDepartmentId}
            onChange={(e) =>
              setCreateForm({ ...createForm, departmentId: e.target.value })
            }
            disabled={submitting}
            required
          >
            <option value="">Select Department</option>
            {departments.map((dept) => (
              <option key={dept.departmentId} value={dept.departmentId}>
                {dept.departmentName}
              </option>
            ))}
          </select>

          <input
            placeholder="Username (4-30 chars)"
            value={createForm.username}
            onChange={(e) =>
              setCreateForm({ ...createForm, username: e.target.value })
            }
            disabled={submitting}
            required
          />

          <input
            type="password"
            placeholder="Password (min 8 chars)"
            value={createForm.password}
            onChange={(e) =>
              setCreateForm({ ...createForm, password: e.target.value })
            }
            disabled={submitting}
            required
          />

          <select
            value={createForm.allocationType}
            onChange={(e) =>
              setCreateForm({
                ...createForm,
                allocationType: e.target.value,
                projectId: e.target.value === "BENCH" ? "" : createForm.projectId,
              })
            }
            disabled={submitting}
          >
            <option value="BENCH">BENCH</option>
            <option value="PROJECT">PROJECT</option>
          </select>

          {createForm.allocationType === "PROJECT" && (
            <select
              value={createForm.projectId}
              onChange={(e) =>
                setCreateForm({ ...createForm, projectId: e.target.value })
              }
              disabled={submitting}
              required
            >
              <option value="">Select Project</option>
              {projects.map((proj) => (
                <option key={proj.projectId} value={proj.projectId}>
                  {proj.projectName} ({proj.status})
                </option>
              ))}
            </select>
          )}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Save Employee"}
          </button>
        </form>
      )}

      <div className="panel">
        <div className="filters-row">
          <input
            className="search-input"
            placeholder="Search employee by name, email, or username..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />

          <select
            className="filter-select"
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="ALL">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.departmentId} value={dept.departmentName}>
                {dept.departmentName}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={allocationFilter}
            onChange={(e) => {
              setAllocationFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="ALL">All Allocations</option>
            <option value="PROJECT">PROJECT</option>
            <option value="BENCH">BENCH</option>
          </select>

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="id_asc">Sort: ID (Asc)</option>
            <option value="id_desc">Sort: ID (Desc)</option>
            <option value="name_asc">Sort: Name (A-Z)</option>
            <option value="name_desc">Sort: Name (Z-A)</option>
            <option value="email_asc">Sort: Email (A-Z)</option>
          </select>

          <select
            className="filter-select"
            value={viewMode}
            onChange={(e) => {
              setViewMode(e.target.value);
              setPage(0);
            }}
          >
            <option value="PAGINATED">Paginated</option>
            <option value="ALL">Show All</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-state">Loading employees...</div>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Project</th>
                  <th>Allocation</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {displayedEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.departmentName}</td>
                    <td>{employee.projectName}</td>
                    <td>
                      <span
                        className={`status ${employee.allocationType.toLowerCase()}`}
                      >
                        {employee.allocationType}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="table-btn info"
                          onClick={() => handleViewDetails(employee)}
                          disabled={detailLoading || submitting}
                        >
                          View
                        </button>
                        <button
                          className="table-btn edit"
                          onClick={() => openEditModal(employee)}
                          disabled={submitting}
                        >
                          Edit
                        </button>
                        <button
                          className="table-btn allocate"
                          onClick={() => openAllocationModal(employee)}
                          disabled={submitting}
                        >
                          Allocate
                        </button>
                        <button
                          className="reject-button"
                          onClick={() => handleDeleteEmployee(employee)}
                          disabled={submitting}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {displayedEmployees.length === 0 && (
                  <tr>
                    <td colSpan="7">No employees found.</td>
                  </tr>
                )}
              </tbody>
            </table>

            {viewMode === "PAGINATED" &&
              !search.trim() &&
              departmentFilter === "ALL" &&
              allocationFilter === "ALL" && (
                <div className="pagination-bar">
                  <span>
                    Page {page + 1} of {totalPages} ({totalElements} total)
                  </span>

                  <div className="action-buttons">
                    <select
                      className="filter-select"
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(0);
                      }}
                    >
                      <option value={5}>5 / page</option>
                      <option value={10}>10 / page</option>
                      <option value={20}>20 / page</option>
                    </select>

                    <button
                      className="secondary-button"
                      disabled={page <= 0 || loading}
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                    >
                      Previous
                    </button>
                    <button
                      className="secondary-button"
                      disabled={page + 1 >= totalPages || loading}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
          </>
        )}
      </div>

      {/* Employee Details Modal */}
      {selectedEmployee && (
        <div className="modal-backdrop" onClick={() => setSelectedEmployee(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Employee Details</h3>
              <button
                className="modal-close"
                onClick={() => setSelectedEmployee(null)}
              >
                ×
              </button>
            </div>

            <div className="detail-list">
              <div className="summary-item">
                <span>Employee ID</span>
                <strong>{selectedEmployee.id}</strong>
              </div>
              <div className="summary-item">
                <span>Name</span>
                <strong>{selectedEmployee.name}</strong>
              </div>
              <div className="summary-item">
                <span>Email</span>
                <strong>{selectedEmployee.email}</strong>
              </div>
              <div className="summary-item">
                <span>Username</span>
                <strong>{selectedEmployee.user?.username || "-"}</strong>
              </div>
              <div className="summary-item">
                <span>Department</span>
                <strong>{selectedEmployee.departmentName}</strong>
              </div>
              <div className="summary-item">
                <span>Allocation</span>
                <strong>{selectedEmployee.allocationType}</strong>
              </div>
              <div className="summary-item">
                <span>Project</span>
                <strong>{selectedEmployee.projectName}</strong>
              </div>
              {selectedBenchInfo && (
                <>
                  <div className="summary-item">
                    <span>Bench Since</span>
                    <strong>{selectedBenchInfo.benchDate || "-"}</strong>
                  </div>
                  <div className="summary-item">
                    <span>Bench Status</span>
                    <strong>{selectedBenchInfo.status || "-"}</strong>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {editingEmployee && (
        <div className="modal-backdrop" onClick={() => setEditingEmployee(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Employee #{editingEmployee.id}</h3>
              <button
                className="modal-close"
                onClick={() => setEditingEmployee(null)}
              >
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleUpdateEmployee}>
              <label>Name</label>
              <input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                disabled={submitting}
                required
              />

              <label>Email</label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                disabled={submitting}
                required
              />

              <label>Department</label>
              <select
                value={editForm.departmentId}
                onChange={(e) =>
                  setEditForm({ ...editForm, departmentId: e.target.value })
                }
                disabled={submitting}
                required
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.departmentId} value={dept.departmentId}>
                    {dept.departmentName}
                  </option>
                ))}
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setEditingEmployee(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Update Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Allocation Modal */}
      {allocatingEmployee && (
        <div className="modal-backdrop" onClick={() => setAllocatingEmployee(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Allocation — {allocatingEmployee.name}</h3>
              <button
                className="modal-close"
                onClick={() => setAllocatingEmployee(null)}
              >
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleUpdateAllocation}>
              <label>Allocation Type</label>
              <select
                value={allocationForm.allocationType}
                onChange={(e) =>
                  setAllocationForm({
                    allocationType: e.target.value,
                    projectId:
                      e.target.value === "BENCH" ? "" : allocationForm.projectId,
                  })
                }
                disabled={submitting}
              >
                <option value="BENCH">BENCH</option>
                <option value="PROJECT">PROJECT</option>
              </select>

              {allocationForm.allocationType === "PROJECT" && (
                <>
                  <label>Project</label>
                  <select
                    value={allocationForm.projectId}
                    onChange={(e) =>
                      setAllocationForm({
                        ...allocationForm,
                        projectId: e.target.value,
                      })
                    }
                    disabled={submitting}
                    required
                  >
                    <option value="">Select Project</option>
                    {projects.map((proj) => (
                      <option key={proj.projectId} value={proj.projectId}>
                        {proj.projectName} ({proj.status})
                      </option>
                    ))}
                  </select>
                </>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setAllocatingEmployee(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Update Allocation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
