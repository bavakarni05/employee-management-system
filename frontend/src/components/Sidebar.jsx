function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    "Dashboard",
    "Employees",
    "Departments",
    "Projects",
    "Bench",
    "Leaves",
  ];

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
            key={item}
            className={`menu-item ${
              activePage === item ? "active" : ""
            }`}
            onClick={() => setActivePage(item)}
          >
            {item === "Dashboard" && "▦"}
            {item === "Employees" && "♙"}
            {item === "Departments" && "▤"}
            {item === "Projects" && "▣"}
            {item === "Bench" && "◷"}
            {item === "Leaves" && "▧"}
            <span>{item}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="admin-avatar">A</div>
        <div>
          <strong>Administrator</strong>
          <small>Admin Account</small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;