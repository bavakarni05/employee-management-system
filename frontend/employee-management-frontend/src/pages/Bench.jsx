import { employees } from "../data/sampleData";

function Bench() {
  const benchEmployees = employees.filter(
    (employee) => employee.allocation === "BENCH"
  );

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Bench Management</h2>
          <p>Employees currently available for project allocation.</p>
        </div>
      </div>

      <div className="panel">
        <h3>Employees on Bench</h3>

        <table>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Bench Status</th>
            </tr>
          </thead>

          <tbody>
            {benchEmployees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.id}</td>
                <td>{employee.name}</td>
                <td>{employee.email}</td>
                <td>{employee.department}</td>
                <td>
                  <span className="status bench">ON BENCH</span>
                </td>
              </tr>
            ))}

            {benchEmployees.length === 0 && (
              <tr>
                <td colSpan="5">No employees are currently on bench.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Bench;