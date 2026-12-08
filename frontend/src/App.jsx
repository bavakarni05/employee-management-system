import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Departments from "./pages/Departments";
import Projects from "./pages/Projects";
import Bench from "./pages/Bench";
import Leaves from "./pages/Leaves";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  function renderPage() {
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

      default:
        return <Dashboard />;
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-area">
        <Header activePage={activePage} />
        {renderPage()}
      </main>
    </div>
  );
}

export default App;