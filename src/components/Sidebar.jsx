const menuItems = [
  "Dashboard",
  "Collection Points",
  "Shelter Requirements",
  "My Pickups",
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">B</div>
        <div>
          <h2>Blanket Run</h2>
          <span>Donation Network</span>
        </div>
      </div>

      <p className="menu-label">MENU</p>

      <nav>
        {menuItems.map((item) => (
          <button
            key={item}
            className={`nav-item ${activePage === item ? "active" : ""}`}
            onClick={() => setActivePage(item)}
          >
            {item === "Dashboard" && "▦"}
            {item === "Collection Points" && "▣"}
            {item === "Shelter Requirements" && "⌂"}
            {item === "My Pickups" && "↗"}
            <span>{item}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-avatar">V</div>
        <div>
          <strong>Volunteer</strong>
          <span>Team Member</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;