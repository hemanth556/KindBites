import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowUpRight, X } from "lucide-react";
import Brand from "../Components/Common/Brand";
import LogoutButton from "../Components/Common/LogoutButton";

function Sidebar({ navigation, role, onNavigate, onClose }) {
  return (
    <aside className="kb-rail">
      <div className="kb-rail-head">
        <Brand onClick={onNavigate} />
        {onClose && (
          <button className="kb-icon-button" type="button" onClick={onClose} autoFocus aria-label="Close navigation">
            <X size={20} />
          </button>
        )}
      </div>
      <p className="kb-rail-label">{role} workspace</p>
      <nav className="kb-rail-links" aria-label={role + " workspace"}>
        {navigation.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} onClick={onNavigate} className="kb-rail-link" end>
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
            <ArrowUpRight size={14} className="kb-rail-arrow" aria-hidden="true" />
          </NavLink>
        ))}
      </nav>
      <div className="kb-rail-footer"><LogoutButton /></div>
    </aside>
  );
}

export default function PortalLayout({ role, navigation, Navbar }) {
  const { pathname } = useLocation();
  const dialogRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuSession, setMenuSession] = useState(0);
  const activePath = pathname.replace(/\/+$/, "");
  const title = navigation.find(({ path }) => path === activePath)?.label || role + " workspace";

  function openMenu() {
    dialogRef.current?.showModal();
    setMenuOpen(true);
    setMenuSession((session) => session + 1);
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    function closeOnDesktop(event) {
      if (event.matches) dialogRef.current?.close();
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className="kb-portal">
      <a href="#workspace-content" className="kb-skip-link">Skip to content</a>
      <div className="kb-desktop-rail">
        <Sidebar role={role} navigation={navigation} />
      </div>
      <dialog
        id="workspace-navigation"
        ref={dialogRef}
        aria-label={role + " navigation"}
        className="kb-drawer"
        onClose={() => setMenuOpen(dialogRef.current?.open ?? false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        {menuSession > 0 && (
          <Sidebar key={menuSession} role={role} navigation={navigation} onNavigate={closeMenu} onClose={closeMenu} />
        )}
      </dialog>
      <div className="kb-workspace">
        <Navbar title={title} onMenuClick={openMenu} menuOpen={menuOpen} />
        <main id="workspace-content" tabIndex={-1} className="kb-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
