import { Link } from "@tanstack/react-router";

export default function Header() {
  return (
    <nav className="header-container">
      <div className="header-logo">
        <Link to={"/"}>
          <div className="logo">Logo</div>
        </Link>
        <h1>Dashboard</h1>
      </div>
      <div className="header-nav">
        <Link to={"/settings"}>
          <div className="header-settings">Settings</div>
        </Link>
        <Link to={"/logs"}>
          <div className="header-logs">Logs</div>
        </Link>
      </div>
    </nav>
  );
}
