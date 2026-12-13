import { NavLink, Outlet } from "react-router-dom";

export default function Layout({
  user,
  busy,
  banner,
  onDismissBanner,
  onSync,
  onRefresh,
  onLogout,
}) {
  return (
    <div>
      <header className="topbar">
        <div className="container row-between">
          <nav className="nav-links">
            <NavLink
              to="/files"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Files
            </NavLink>
            <NavLink
              to="/servers"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Storage Node
            </NavLink>
            {user.role === "admin" && (
              <NavLink
                to="/permissions"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                Permissions
              </NavLink>
            )}
          </nav>

          <div className="row-gap">
            <span className="badge">
              {user.username} ({user.role} · {user.department})
            </span>

            <button
              type="button"
              className="btn btn-success"
              onClick={onSync}
              disabled={busy}
            >
              Sync
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={onRefresh}
              disabled={busy}
            >
              Refresh
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container stack-lg">
        {banner && (
          <div
            className={`banner ${banner.type === "ok" ? "banner-ok" : "banner-err"}`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              className="link-btn"
              onClick={onDismissBanner}
            >
              Dismiss
            </button>
          </div>
        )}

        <Outlet />
      </main>
    </div>
  );
}
