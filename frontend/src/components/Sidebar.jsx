import { useAuth } from "../context/AuthContext";

function Sidebar({ activePage, setActivePage }) {
  const { user, isAdmin } = useAuth();

  const adminMenu = [
    { key: "Dashboard", icon: "▦" },
    { key: "Employees", icon: "♙" },
    { key: "Departments", icon: "▤" },
    { key: "Projects", icon: "▣" },
    { key: "Bench", icon: "◷" },
    { key: "Leaves", icon: "▧" },
    { key: "Admins", icon: "⚙" },
  ];

  const employeeMenu = [
    { key: "My Profile", icon: "♙" },
    { key: "My Leaves", icon: "▧" },
  ];

  const menuItems = isAdmin ? adminMenu : employeeMenu;
  const avatarLetter = (user?.username?.[0] || "U").toUpperCase();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>EMS</h2>
        <span>Employee Management</span>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => (
          <button
            key={item.key}
            className={`menu-item ${activePage === item.key ? "active" : ""}`}
            onClick={() => setActivePage(item.key)}
          >
            {item.icon}
            <span>{item.key}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="admin-avatar">{avatarLetter}</div>
        <div>
          <strong>{user?.username || "User"}</strong>
          <small>{isAdmin ? "Admin Account" : "Employee Account"}</small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
