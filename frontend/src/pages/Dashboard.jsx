import { useCallback, useEffect, useState } from "react";
import { getAllBenchEmployees } from "../api/benchApi";
import { getAllDepartments } from "../api/departmentApi";
import { getAllEmployees } from "../api/employeeApi";
import { getPendingLeaves } from "../api/leaveApi";
import { getAllProjects } from "../api/projectApi";
import StatusBanner from "../components/StatusBanner";
import { extractApiErrorMessage } from "../utils/error";
import { enrichEmployees } from "../utils/mappers";

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [benchList, setBenchList] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [empData, deptData, projData, benchData, pendingData] =
        await Promise.all([
          getAllEmployees(),
          getAllDepartments(),
          getAllProjects(),
          getAllBenchEmployees(),
          getPendingLeaves(),
        ]);

      setEmployees(enrichEmployees(empData || [], deptData || []));
      setDepartments(deptData || []);
      setProjects(projData || []);
      setBenchList(benchData || []);
      setPendingLeaves(pendingData || []);
    } catch (err) {
      setError(
        err.userMessage || extractApiErrorMessage(err, "Failed to load dashboard data.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeProjectsCount = projects.filter(
    (p) => (p.status || "").toUpperCase() === "ACTIVE"
  ).length;
  const projectAllocatedCount = employees.filter(
    (emp) => emp.allocationType === "PROJECT"
  ).length;

  const cards = [
    {
      title: "Total Employees",
      value: employees.length,
      icon: "♙",
      color: "blue",
    },
    {
      title: "Departments",
      value: departments.length,
      icon: "▤",
      color: "purple",
    },
    {
      title: "Active Projects",
      value: activeProjectsCount,
      icon: "▣",
      color: "green",
    },
    {
      title: "Employees on Bench",
      value: benchList.length,
      icon: "◷",
      color: "orange",
    },
  ];

  const recentEmployees = [...employees]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Here&apos;s what&apos;s happening in your organization.</p>
        </div>

        <button
          className="secondary-button"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <StatusBanner error={error} onDismiss={() => setError("")} />

      {loading ? (
        <div className="panel loading-panel">Loading dashboard metrics...</div>
      ) : (
        <>
          <div className="stats-grid">
            {cards.map((card) => (
              <div className="stat-card" key={card.title}>
                <div className={`stat-icon ${card.color}`}>{card.icon}</div>
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            ))}
          </div>

          <div className="dashboard-grid">
            <div className="panel">
              <h3>Recent Employees</h3>

              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Allocation</th>
                  </tr>
                </thead>

                <tbody>
                  {recentEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.name}</td>
                      <td>{employee.departmentName}</td>
                      <td>
                        <span
                          className={`status ${employee.allocationType.toLowerCase()}`}
                        >
                          {employee.allocationType}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {recentEmployees.length === 0 && (
                    <tr>
                      <td colSpan="3">No employees found in the database.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="panel summary-panel">
              <h3>Quick Summary</h3>

              <div className="summary-item">
                <span>Total Projects</span>
                <strong>{projects.length}</strong>
              </div>

              <div className="summary-item">
                <span>Project Allocated Employees</span>
                <strong>{projectAllocatedCount}</strong>
              </div>

              <div className="summary-item">
                <span>Total Departments</span>
                <strong>{departments.length}</strong>
              </div>

              <div className="summary-item">
                <span>Pending Leave Requests</span>
                <strong>{pendingLeaves.length}</strong>
              </div>
            </div>
          </div>

          <div className="panel section-spacer">
            <h3>Department-wise Employee Count</h3>
            {departments.length === 0 ? (
              <p>No departments created yet.</p>
            ) : (
              <div className="dept-summary-list">
                {departments.map((dept) => (
                  <div className="summary-item" key={dept.departmentId}>
                    <span>{dept.departmentName}</span>
                    <strong>{(dept.employeeList || []).length} Employees</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
