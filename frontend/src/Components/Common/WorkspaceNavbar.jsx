import { Menu } from "lucide-react";
import { useSelector } from "react-redux";
import ProfileAvatar from "./ProfileAvatar";

export default function WorkspaceNavbar({ title, onMenuClick, menuOpen, role, profileField }) {
  const user = useSelector((state) => state.auth.user);
  const displayName = user?.profile?.[profileField] || user?.name || role;

  return (
    <header className="kb-topbar">
      <div className="kb-topbar-start">
        <button
          type="button"
          className="kb-icon-button kb-menu-toggle"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-controls="workspace-navigation"
          aria-expanded={menuOpen}
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <p className="kb-breadcrumb">
          <span>{role} workspace</span>
          <span aria-hidden="true">/</span>
          <strong>{title}</strong>
        </p>
      </div>
      <div className="kb-topbar-account">
        <p className="kb-account-name">{displayName}</p>
        <ProfileAvatar name={displayName} src={user?.profile_photo_url} />
      </div>
    </header>
  );
}
