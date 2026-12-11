import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function Header({ activePage }) {
  const { user, isAdmin, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const avatarLetter = (user?.username?.[0] || "U").toUpperCase();

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
  }

  return (
    <header className="header">
      <div>
        <h2>{activePage}</h2>
        <p>Welcome back, {user?.username || "User"}! Here&apos;s your management overview.</p>
      </div>

      <div className="header-right">
        <div className="profile">
          <div className="profile-avatar">{avatarLetter}</div>
          <div>
            <strong>{user?.username || "User"}</strong>
            <small>{isAdmin ? "Administrator" : "Employee"}</small>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Signing out..." : "Logout"}
        </button>
      </div>
    </header>
  );
}

export default Header;
