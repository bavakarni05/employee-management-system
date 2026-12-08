import {
  employees,
  departments,
  projects,
  leaves,
} from "../data/sampleData";

function Dashboard() {
  const benchCount = employees.filter(
    (employee) => employee.allocation === "BENCH"
  ).length;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "PENDING"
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
      value: projects.filter((p) => p.status === "ACTIVE").length,
      icon: "▣",
      color: "green",
    },
    {
      title: "Employees on Bench",
      value: benchCount,
      icon: "◷",
      color: "orange",
    },
  ];

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Here's what's happening in your organization.</p>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <div className="stat-card" key={card.title}>
            <div className={`stat-icon ${card.color}`}>
              {card.icon}
            </div>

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
              {employees.slice(0, 5).map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.name}</td>
                  <td>{employee.department}</td>
                  <td>
                    <span className={`status ${employee.allocation.toLowerCase()}`}>
                      {employee.allocation}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel summary-panel">
          <h3>Quick Summary</h3>

          <div className="summary-item">
            <span>Active Projects</span>
            <strong>{projects.length}</strong>
          </div>

          <div className="summary-item">
            <span>Total Departments</span>
            <strong>{departments.length}</strong>
          </div>

          <div className="summary-item">
            <span>Pending Leave Requests</span>
            <strong>{pendingLeaves}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;