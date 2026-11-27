
import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, UserCog, Package,
  ShoppingCart, History, Network, Workflow,
  Activity, Settings, Signal, Menu, X,
  Search, Bell, Sun, Moon, ChevronDown, User,
  Zap,
} from "lucide-react";

const links = [
  ["Dashboard",        "/",              LayoutDashboard],
  ["Customers",        "/customers",     Users],
  ["Service Agents",   "/agents",        UserCog],
  ["Service Plans",    "/plans",         Package],
  ["Service Orders",   "/orders",        ShoppingCart],
  ["Order History",    "/order-history", History],
  ["Network Resources","/resources",     Network],
  ["Provisioning",     "/provisioning",  Workflow],
  ["Activation",       "/activation",    Activity],
  ["Settings",         "/settings",      Settings],
];

const pageTitles = Object.fromEntries(links.map(([n, p]) => [p, n]));

const defaultProfile = { name: "Admin User", email: "admin@nexustelecom.in", phone: "" };

function useAdminProfile() {
  const [profile, setProfile] = useState(() => {
    try { return { ...defaultProfile, ...(JSON.parse(localStorage.getItem("telecomAdminProfile")) || {}) }; }
    catch { return defaultProfile; }
  });
  useEffect(() => {
    const refresh = () => {
      try { setProfile({ ...defaultProfile, ...(JSON.parse(localStorage.getItem("telecomAdminProfile")) || {}) }); }
      catch { setProfile(defaultProfile); }
    };
    window.addEventListener("telecom-profile-update", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("telecom-profile-update", refresh); window.removeEventListener("storage", refresh); };
  }, []);
  return profile;
}

/* ─────────────────── SIDEBAR ─────────────────── */
export function Sidebar({ open, close }) {
  const profile = useAdminProfile();
  const adminName = profile.name || "Admin User";

  return (
    <>
      <div className={`scrim ${open ? "show" : ""}`} onClick={close} />
      <aside className={`sidebar ${open ? "open" : ""}`}>

        {/* Brand */}
        <div className="brand">
          <div className="brand-icon">
            <Signal size={20} color="white" />
          </div>
          <div>
            <div className="brand-name">Nexus<span>Telecom</span></div>
            <div className="brand-sub">Operations Portal</div>
          </div>
          <button className="mobile-close" onClick={close} aria-label="Close sidebar" type="button">
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">MAIN MENU</div>
        <nav>
          {links.map(([name, path, Icon]) => (
            <NavLink
              key={path} to={path} end={path === "/"}
              onClick={close}
              className={({ isActive }) => `nav-item ${isActive ? "selected" : ""}`}
            >
              <Icon size={17} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        <NavLink to="/settings" onClick={close} className="sidebar-user" title="Open profile">
          <div className="avatar">{adminName.slice(0, 2).toUpperCase()}</div>
          <div>
            <b style={{ fontSize: 12, color: "#c8daea" }}>{adminName}</b>
            <small>System Admin</small>
          </div>
          <ChevronDown size={15} style={{ marginLeft: "auto", color: "#4c6b87" }} />
        </NavLink>
      </aside>
    </>
  );
}

/* ─────────────────── TOPBAR ─────────────────── */
export function Topbar({ menu, dark, toggle }) {
  const location  = useLocation();
  const navigate  = useNavigate();
  const profile   = useAdminProfile();
  const adminName = profile.name || "Admin User";

  const [showNotif,   setShowNotif]   = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef(null);
  const notifRef   = useRef(null);

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("telecomNotifications");
      if (saved) return JSON.parse(saved);
      return [
        { id: 1, title: "New service order",     message: "A new customer service order has been received.", time: "Just now",        read: false },
        { id: 2, title: "Provisioning update",   message: "A provisioning task is waiting for processing.",  time: "10 minutes ago",  read: false },
        { id: 3, title: "Activation completed",  message: "A service activation was completed successfully.",time: "1 hour ago",      read: true  },
      ];
    } catch { return []; }
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handler = e => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
      if (notifRef.current   && !notifRef.current.contains(e.target))   setShowNotif(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => { setShowProfile(false); setShowNotif(false); }, [location.pathname]);

  function saveNotifications(updated) {
    setNotifications(updated);
    localStorage.setItem("telecomNotifications", JSON.stringify(updated));
  }
  const markAllRead = () => saveNotifications(notifications.map(n => ({ ...n, read: true })));
  const markRead    = id => saveNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));

  return (
    <header className="topbar">
      <div className="top-left">
        <button className="icon-btn menu-btn" onClick={menu} aria-label="Open menu" type="button">
          <Menu size={19} />
        </button>
        <span className="muted" style={{ fontSize: 13 }}>Workspace</span>
        <span className="slash" style={{ color: "var(--line)", fontSize: 18, fontWeight: 300 }}>/</span>
        <b style={{ fontSize: 13, fontWeight: 600 }}>{pageTitles[location.pathname] || "Page"}</b>
      </div>

      <div className="top-right">
        {/* Search */}
        <label className="top-search">
          <Search size={15} />
          <input placeholder="Search workspace..." />
        </label>

        {/* Theme toggle */}
        <button className="icon-btn" title="Toggle theme" onClick={toggle} type="button">
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications */}
        <div className="notification-wrapper" ref={notifRef}>
          <button className="icon-btn" title="Notifications" type="button"
            onClick={() => { setShowNotif(v => !v); setShowProfile(false); }}>
            <Bell size={17} />
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </button>

          {showNotif && (
            <div className="notification-panel">
              <div className="notification-header">
                <div>
                  <strong>Notifications</strong>
                  <small>{unreadCount} unread</small>
                </div>
                <button className="notification-close" onClick={() => setShowNotif(false)} type="button">
                  <X size={16} />
                </button>
              </div>
              <button className="mark-read-button" onClick={markAllRead} disabled={unreadCount === 0} type="button">
                Mark all as read
              </button>
              <div className="notification-list">
                {notifications.length === 0
                  ? <p className="notification-empty">All caught up!</p>
                  : notifications.map(n => (
                    <button key={n.id} className={`notification-item ${n.read ? "read" : "unread"}`}
                      onClick={() => markRead(n.id)} type="button">
                      <span className="notification-indicator" />
                      <span className="notification-content">
                        <strong>{n.title}</strong>
                        <span>{n.message}</span>
                        <small>{n.time}</small>
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="profile-wrapper" ref={profileRef}>
          <button className="top-profile" type="button"
            aria-expanded={showProfile}
            onClick={() => { setShowProfile(v => !v); setShowNotif(false); }}>
            <div className="avatar">{adminName.slice(0, 2).toUpperCase()}</div>
            <div>
              <b style={{ fontSize: 13 }}>{adminName}</b>
              <small>Administrator</small>
            </div>
            <ChevronDown size={15} />
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              <button type="button" onClick={() => { setShowProfile(false); navigate("/settings"); }}>
                <User size={15} /> My Profile
              </button>
              <button type="button" onClick={() => { setShowProfile(false); navigate("/settings"); }}>
                <Settings size={15} /> Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
