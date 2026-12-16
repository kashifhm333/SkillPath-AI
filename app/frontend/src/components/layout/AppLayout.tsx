import {
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  Compass,
  Flag,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { Logo, Pill } from "../ui";
import { ThemeToggle } from "../common/ThemeToggle";

const navigation = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/roadmap", label: "My roadmap", icon: Map },
  { to: "/app/learn", label: "Learn", icon: BookOpen },
  { to: "/app/resources", label: "Resources", icon: Compass },
  { to: "/app/practice", label: "Practice", icon: Target },
  { to: "/app/projects", label: "Projects", icon: FolderKanban },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/app/goals", label: "Goals", icon: Flag },
];

export function AppLayout() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [topbarMenuOpen, setTopbarMenuOpen] = useState(false);

  const sidebarMenuRef = useRef<HTMLDivElement>(null);
  const topbarMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.notifications
      .getNotifications()
      .then((res) => {
        setUnreadCount(res.unreadCount);
      })
      .catch(() => {
        // keep default fallback count
      });
  }, []);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        sidebarMenuRef.current &&
        !sidebarMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
      if (
        topbarMenuRef.current &&
        !topbarMenuRef.current.contains(event.target as Node)
      ) {
        setTopbarMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setTopbarMenuOpen(false);
    await logout();
    navigate("/signin");
  };

  const displayName = user?.name || "Alex Morgan";
  const userEmail = user?.email || "alex@example.com";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const currentGoal = profile?.goal || "AI Engineer";

  return (
    <div className="app-shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="sidebar-top">
          <Logo light />
          <button
            className="sidebar-close"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X />
          </button>
        </div>
        <div className="path-switcher">
          <div className="mini-path-icon">
            <Sparkles size={17} />
          </div>
          <div>
            <span>Current path</span>
            <strong>{currentGoal}</strong>
          </div>
          <ChevronDown size={16} />
        </div>
        <nav className="sidebar-nav" aria-label="Learning navigation">
          <span className="nav-label">Workspace</span>
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}>
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
          <span className="nav-label nav-label-space">Account</span>
          <NavLink to="/app/notifications" onClick={() => setOpen(false)}>
            <Bell size={19} />
            <span>Notifications</span>
            {unreadCount > 0 && <b>{unreadCount}</b>}
          </NavLink>
          <NavLink to="/app/profile" onClick={() => setOpen(false)}>
            <UserRound size={19} />
            <span>Profile</span>
          </NavLink>
          <NavLink to="/app/settings" onClick={() => setOpen(false)}>
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>
        </nav>
        <div className="sidebar-footer" ref={sidebarMenuRef}>
          <button
            type="button"
            className="avatar-btn"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            aria-expanded={userMenuOpen}
            aria-label="User account menu"
          >
            <div className="avatar-wrapper">
              <div className="avatar">{initials}</div>
              <span className="avatar-status-badge" />
            </div>
            <div className="avatar-info">
              <strong className="avatar-name">{displayName}</strong>
              <span className="avatar-role">Pro Learner</span>
            </div>
            <ChevronDown size={16} className={`avatar-chevron ${userMenuOpen ? "open" : ""}`} />
          </button>

          {userMenuOpen && (
            <div className="profile-dropdown-menu">
              <div className="menu-header">
                <div className="menu-avatar">{initials}</div>
                <div className="menu-header-text">
                  <strong>{displayName}</strong>
                  <span>{userEmail}</span>
                </div>
              </div>
              <div className="menu-divider" />
              <div className="menu-badge-row">
                <span className="pro-badge"><ShieldCheck size={12} /> PRO MEMBER</span>
                <span className="streak-badge">🔥 {profile?.streakDays || 12}d streak</span>
              </div>
              <div className="menu-divider" />
              <Link
                to="/app/profile"
                className="menu-item"
                onClick={() => setUserMenuOpen(false)}
              >
                <UserRound size={16} />
                <span>My Profile</span>
              </Link>
              <Link
                to="/app/settings"
                className="menu-item"
                onClick={() => setUserMenuOpen(false)}
              >
                <Settings size={16} />
                <span>Account Settings</span>
              </Link>
              <div className="menu-divider" />
              <button
                type="button"
                onClick={handleLogout}
                className="menu-item sign-out-item"
              >
                <LogOut size={16} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </aside>
      <div className="app-main">
        <header className="app-topbar">
          <button
            className="app-menu"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu />
          </button>
          <div className="mobile-logo">
            <Logo />
          </div>
          <div className="topbar-status">
            <span className="live-dot" /> Roadmap adapted today{" "}
            <Pill tone="green">On track</Pill>
          </div>

          <div className="topbar-actions">
            <ThemeToggle />

            <Link
              to="/app/notifications"
              className="icon-button"
              aria-label={`Notifications, ${unreadCount} unread`}
            >
              <Bell size={18} />
              {unreadCount > 0 && <span>{unreadCount}</span>}
            </Link>

            {/* Topbar User Profile Menu */}
            <div className="topbar-user-wrap" ref={topbarMenuRef}>
              <button
                type="button"
                className="topbar-profile-trigger"
                onClick={() => setTopbarMenuOpen(!topbarMenuOpen)}
                aria-expanded={topbarMenuOpen}
                aria-label="Toggle user profile menu"
              >
                <div className="topbar-avatar">{initials}</div>
                <span className="topbar-username">{displayName.split(" ")[0]}</span>
                <ChevronDown size={14} className={`topbar-chevron ${topbarMenuOpen ? "open" : ""}`} />
              </button>

              {topbarMenuOpen && (
                <div className="profile-dropdown-menu topbar-dropdown">
                  <div className="menu-header">
                    <div className="menu-avatar">{initials}</div>
                    <div className="menu-header-text">
                      <strong>{displayName}</strong>
                      <span>{userEmail}</span>
                    </div>
                  </div>
                  <div className="menu-divider" />
                  <div className="menu-badge-row">
                    <span className="pro-badge"><ShieldCheck size={12} /> PRO MEMBER</span>
                    <span className="streak-badge">🔥 {profile?.streakDays || 12}d streak</span>
                  </div>
                  <div className="menu-divider" />
                  <Link
                    to="/app/profile"
                    className="menu-item"
                    onClick={() => setTopbarMenuOpen(false)}
                  >
                    <UserRound size={16} />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/app/settings"
                    className="menu-item"
                    onClick={() => setTopbarMenuOpen(false)}
                  >
                    <Settings size={16} />
                    <span>Account Settings</span>
                  </Link>
                  <div className="menu-divider" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="menu-item sign-out-item"
                  >
                    <LogOut size={16} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
