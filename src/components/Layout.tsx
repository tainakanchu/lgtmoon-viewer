import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Random" },
  { to: "/favorites", label: "Favorites" },
  { to: "/ignore-ranges", label: "Ignore Ranges" },
  { to: "/settings", label: "Settings" },
  { to: "/import", label: "Import" },
];

export function Layout() {
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title" aria-label="lgtmoon Viewer">
          <span className="app-title-solid">LGT</span>MOON
        </h1>
      </header>
      <nav className="app-nav">
        {navItems.map((item, i) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            <small className="nav-page">p.{String(i + 1).padStart(2, "0")}</small>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
