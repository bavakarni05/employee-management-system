import { useCallback, useEffect, useState } from "react";
import {
  createProject,
  deleteProject,
  getAllProjects,
  getEmployeesByProjectId,
  getProjectById,
  updateProject,
} from "../api/projectApi";
import StatusBanner from "../components/StatusBanner";
import { extractApiErrorMessage } from "../utils/error";

const PROJECT_STATUSES = ["ACTIVE", "ON_HOLD", "COMPLETED", "INACTIVE"];

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    projectName: "",
    description: "",
    status: "ACTIVE",
  });

  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm] = useState({
    projectName: "",
    description: "",
    status: "ACTIVE",
  });

  const [selectedProject, setSelectedProject] = useState(null);
  const [assignedEmployees, setAssignedEmployees] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllProjects();
      setProjects(data || []);
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to load projects.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function handleCreateProject(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.projectName.trim()) {
      setError("Project name is required.");
      return;
    }

    setSubmitting(true);
    try {
      await createProject({
        projectName: form.projectName.trim(),
        description: form.description.trim(),
        status: form.status,
      });
      setSuccess(`Project "${form.projectName.trim()}" created successfully.`);
      setForm({ projectName: "", description: "", status: "ACTIVE" });
      setShowForm(false);
      await loadProjects();
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to create project.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  function openEditModal(project) {
    setEditingProject(project);
    setEditForm({
      projectName: project.projectName || "",
      description: project.description || "",
      status: project.status || "ACTIVE",
    });
    setError("");
  }

  async function handleUpdateProject(e) {
    e.preventDefault();
    if (!editingProject) return;
    setError("");
    setSuccess("");

    if (!editForm.projectName.trim()) {
      setError("Project name is required.");
      return;
    }

    setSubmitting(true);
    try {
      await updateProject(editingProject.projectId, {
        projectName: editForm.projectName.trim(),
        description: editForm.description.trim(),
        status: editForm.status,
      });
      setSuccess(`Project "${editForm.projectName.trim()}" updated successfully.`);
      setEditingProject(null);
      await loadProjects();
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to update project.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteProject(project) {
    const confirmed = window.confirm(
      `Delete project "${project.projectName}"?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await deleteProject(project.projectId);
      setSuccess(`Project "${project.projectName}" deleted successfully.`);
      if (selectedProject?.projectId === project.projectId) {
        setSelectedProject(null);
      }
      await loadProjects();
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(
            err,
            "Failed to delete project. Unassign employees before deleting."
          )
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleViewProject(project) {
    setDetailLoading(true);
    setError("");
    try {
      const [freshProj, team] = await Promise.all([
        getProjectById(project.projectId),
        getEmployeesByProjectId(project.projectId),
      ]);
      setSelectedProject(freshProj || project);
      setAssignedEmployees(team || []);
    } catch (err) {
      setError(
        err.userMessage ||
          extractApiErrorMessage(err, "Failed to load project details.")
      );
    } finally {
      setDetailLoading(false);
    }
  }

  function getStatusClass(status = "") {
    const upper = status.toUpperCase();
    if (upper === "ACTIVE") return "approved";
    if (upper === "ON_HOLD") return "pending";
    if (upper === "INACTIVE") return "rejected";
    return "project";
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Project Management</h2>
          <p>View and manage the projects handled by your organization.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(!showForm)}
          disabled={submitting}
        >
          {showForm ? "Close Form" : "+ Add Project"}
        </button>
      </div>

      <StatusBanner
        error={error}
        success={success}
        onDismiss={(type) => (type === "error" ? setError("") : setSuccess(""))}
      />

      {showForm && (
        <form className="employee-form" onSubmit={handleCreateProject}>
          <h3>Create New Project</h3>
          <input
            placeholder="Project Name"
            value={form.projectName}
            onChange={(e) => setForm({ ...form, projectName: e.target.value })}
            disabled={submitting}
            required
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            disabled={submitting}
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            disabled={submitting}
          >
            {PROJECT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Save Project"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="panel loading-panel">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="panel">No projects found. Create one to get started.</div>
      ) : (
        <div className="project-grid">
          {projects.map((project) => (
            <div className="panel project-card" key={project.projectId}>
              <div className="project-icon">▣</div>
              <h3>{project.projectName}</h3>
              <p>{project.description || "No description provided."}</p>
              <span className={`status ${getStatusClass(project.status)}`}>
                {project.status}
              </span>

              <div className="card-actions">
                <button
                  className="table-btn info"
                  onClick={() => handleViewProject(project)}
                  disabled={detailLoading || submitting}
                >
                  Team
                </button>
                <button
                  className="table-btn edit"
                  onClick={() => openEditModal(project)}
                  disabled={submitting}
                >
                  Edit
                </button>
                <button
                  className="reject-button"
                  onClick={() => handleDeleteProject(project)}
                  disabled={submitting}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProject && (
        <div className="modal-backdrop" onClick={() => setSelectedProject(null)}>
          <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedProject.projectName} — Assigned Team</h3>
              <button
                className="modal-close"
                onClick={() => setSelectedProject(null)}
              >
                ×
              </button>
            </div>

            <p className="modal-subtitle">
              {selectedProject.description || "No description provided."} (Status:{" "}
              {selectedProject.status})
            </p>

            {assignedEmployees.length === 0 ? (
              <p>No employees are currently assigned to this project.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Username</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td>{emp.id}</td>
                      <td>{emp.name}</td>
                      <td>{emp.email}</td>
                      <td>{emp.user?.username || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {editingProject && (
        <div className="modal-backdrop" onClick={() => setEditingProject(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Project</h3>
              <button
                className="modal-close"
                onClick={() => setEditingProject(null)}
              >
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleUpdateProject}>
              <label>Project Name</label>
              <input
                value={editForm.projectName}
                onChange={(e) =>
                  setEditForm({ ...editForm, projectName: e.target.value })
                }
                disabled={submitting}
                required
              />

              <label>Description</label>
              <input
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                disabled={submitting}
              />

              <label>Status</label>
              <select
                value={editForm.status}
                onChange={(e) =>
                  setEditForm({ ...editForm, status: e.target.value })
                }
                disabled={submitting}
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setEditingProject(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Update Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
