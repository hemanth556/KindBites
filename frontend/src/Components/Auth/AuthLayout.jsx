import { ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import Brand from "../Common/Brand";
import photo from "../../assets/produce-handoff-600.webp";

export default function AuthLayout({ title, description, action, role, children }) {
  const location = useLocation();
  const registering = action === "register";
  const alternatePage = {
    pathname: registering ? "/login" : "/register",
    search: "?role=" + role.toLowerCase(),
  };

  return (
    <main className="kb-auth">
      <div className="auth-topbar">
        <Brand />
        <Link className="auth-home" to="/"><ArrowLeft size={16} aria-hidden="true" /> Back to home</Link>
      </div>

      <div className="auth-grid">
        <aside className="auth-feature">
          <div className="auth-feature-photo">
            <img src={photo} width="600" height="750" alt="Volunteers sharing a crate of fresh produce" loading="lazy" decoding="async" />
          </div>
          <p>Good food.<br /><em>Better shared.</em></p>
        </aside>

        <div className="auth-main">
          <div className="auth-heading">
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          <div className="auth-card">{children}</div>
          <p className="auth-switch">
            {registering ? "Already have an account? " : "New to KindBites? "}
            <Link to={alternatePage} state={location.state}>{registering ? "Sign in" : "Create an account"}</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
