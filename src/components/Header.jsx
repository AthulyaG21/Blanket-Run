function Header({ activePage }) {
  return (
    <header className="header">
      <div>
        <p className="breadcrumb">Blanket Run / {activePage}</p>
        <h1>{activePage}</h1>
      </div>

      <div className="header-right">
        <span className="status-dot"></span>
        <span>Volunteer Portal</span>
      </div>
    </header>
  );
}

export default Header;