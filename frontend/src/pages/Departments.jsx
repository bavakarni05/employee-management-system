import { departments } from "../data/sampleData";

function Departments() {
  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Departments</h2>
          <p>View all departments in your organization.</p>
        </div>
      </div>

      <div className="department-grid">
        {departments.map((department) => (
          <div className="panel department-card" key={department.id}>
            <div className="department-icon">▤</div>
            <h3>{department.name}</h3>
            <p>{department.employees} Employees</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Departments;