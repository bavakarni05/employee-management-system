import { useState } from "react";
import { employees as initialEmployees } from "../data/sampleData";

function Employees() {
  const [employeeList, setEmployeeList] = useState(initialEmployees);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "Backend Development",
  });

  const filteredEmployees = employeeList.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase())
  );

  function addEmployee(e) {
    e.preventDefault();

    const newEmployee = {
      id: Date.now(),
      ...form,
      project: "-",
      allocation: "BENCH",
      status: "Active",
    };

    setEmployeeList([...employeeList, newEmployee]);

    setForm({
      name: "",
      email: "",
      department: "Backend Development",
    });

    setShowForm(false);
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Employee Management</h2>
          <p>Manage your organization's employees.</p>
        </div>

        <button className="primary-button" onClick={() => setShowForm(!showForm)}>
          + Add Employee
        </button>
      </div>

      {showForm && (
        <form className="employee-form" onSubmit={addEmployee}>
          <h3>Add New Employee</h3>

          <input
            placeholder="Employee Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <input
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <select
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          >
            <option>Backend Development</option>
            <option>Frontend Development</option>
            <option>Testing</option>
            <option>DevOps</option>
            <option>Database Administration</option>
            <option>UI/UX Design</option>
          </select>

          <button className="primary-button" type="submit">
            Save Employee
          </button>
        </form>
      )}

      <div className="panel">
        <input
          className="search-input"
          placeholder="Search employee by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Project</th>
              <th>Allocation</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.id}</td>
                <td>{employee.name}</td>
                <td>{employee.email}</td>
                <td>{employee.department}</td>
                <td>{employee.project}</td>
                <td>
                  <span className={`status ${employee.allocation.toLowerCase()}`}>
                    {employee.allocation}
                  </span>
                </td>
              </tr>
            ))}

            {filteredEmployees.length === 0 && (
              <tr>
                <td colSpan="6">No employees found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Employees;