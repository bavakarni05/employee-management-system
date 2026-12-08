import { useState } from "react";
import { leaves as initialLeaves } from "../data/sampleData";

function Leaves() {
  const [leaveList, setLeaveList] = useState(initialLeaves);

  function updateStatus(id, newStatus) {
    setLeaveList(
      leaveList.map((leave) =>
        leave.id === id ? { ...leave, status: newStatus } : leave
      )
    );
  }

  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Leave Management</h2>
          <p>Review and manage employee leave requests.</p>
        </div>
      </div>

      <div className="panel">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>From</th>
              <th>To</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {leaveList.map((leave) => (
              <tr key={leave.id}>
                <td>{leave.employee}</td>
                <td>{leave.type}</td>
                <td>{leave.from}</td>
                <td>{leave.to}</td>
                <td>
                  <span className={`status ${leave.status.toLowerCase()}`}>
                    {leave.status}
                  </span>
                </td>
                <td>
                  {leave.status === "PENDING" ? (
                    <div className="action-buttons">
                      <button
                        className="approve-button"
                        onClick={() => updateStatus(leave.id, "APPROVED")}
                      >
                        Approve
                      </button>

                      <button
                        className="reject-button"
                        onClick={() => updateStatus(leave.id, "REJECTED")}
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    "Completed"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Leaves;