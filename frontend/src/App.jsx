import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import { useAuth } from "./context/AuthContext";
import Admins from "./pages/Admins";
import Bench from "./pages/Bench";
import Dashboard from "./pages/Dashboard";
import Departments from "./pages/Departments";
import Employees from "./pages/Employees";
import Leaves from "./pages/Leaves";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Projects from "./pages/Projects";

import "./App.css";

const ADMIN_PAGES = new Set([
  "Dashboard",
  "Employees",
  "Departments",
  "Projects",
  "Bench",
  "Leaves",
  "Admins",
]);

const EMPLOYEE_PAGES = new Set(["My Profile", "My Leaves"]);

function App() {
  const { initializing, isAuthenticated, isAdmin } = useAuth();
  const [selectedPage, setSelectedPage] = useState("Dashboard");

  const allowedPages = isAdmin ? ADMIN_PAGES : EMPLOYEE_PAGES;
  const defaultPage = isAdmin ? "Dashboard" : "My Profile";
  const activePage = allowedPages.has(selectedPage) ? selectedPage : defaultPage;

  if (initializing) {
    return (
      <div className="login-page">
        <div className="panel loading-panel">Checking session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  function renderPage() {
    if (!isAdmin) {
      switch (activePage) {
        case "My Leaves":
          return <Leaves />;
        case "My Profile":
        default:
          return <Profile />;
      }
    }

    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Employees":
        return <Employees />;

      case "Departments":
        return <Departments />;

      case "Projects":
        return <Projects />;

      case "Bench":
        return <Bench />;

      case "Leaves":
        return <Leaves />;

      case "Admins":
        return <Admins />;

      default:
        return <Dashboard />;
    }
  }

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} setActivePage={setSelectedPage} />

      <main className="main-area">
        <Header activePage={activePage} />
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
