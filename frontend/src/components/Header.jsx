function Header({ activePage }) {
  return (
    <header className="header">
      <div>
        <h2>{activePage}</h2>
        <p>Welcome back! Here's your management overview.</p>
      </div>

      <div className="header-right">
        <button className="notification-button">♧</button>

        <div className="profile">
          <div className="profile-avatar">A</div>
          <div>
            <strong>Admin</strong>
            <small>Administrator</small>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;