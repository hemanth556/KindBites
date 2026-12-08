import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { defaultRoleFor } from "../features/auth/roles";
import { ArrowRight, Mail } from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "../Components/Auth/AuthLayout";
import PasswordField from "../Components/Auth/PasswordField";
import RoleSelector from "../Components/Auth/RoleSelector";
import FormInput from "../Components/Common/FormInput";
import Loader from "../Components/Common/Loader";
import { getMe, loginUser } from "../features/auth/authSlice";

export default function LoginPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const loading = useSelector((state) => state.auth.loginLoading);
  const [selectedRole, setSelectedRole] = useState(() =>
    defaultRoleFor(location.state?.from?.pathname, new URLSearchParams(location.search).get("role"))
  );
  const [formData, setFormData] = useState({ email: "", password: "" });

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    try {
      const response = await dispatch(loginUser({
        email: formData.email.trim(),
        password: formData.password,
        role: selectedRole,
      })).unwrap();

      toast.success(response.message || "Login successful!");
      dispatch(getMe());
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Login failed. Please try again.");
    }
  }

  return (
    <AuthLayout role={selectedRole} title="Welcome back." description="Sign in to your KindBites workspace.">
      <form onSubmit={handleSubmit}>
        <RoleSelector label="Sign in as" selectedRole={selectedRole} onRoleChange={setSelectedRole} />
        <FormInput
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          required
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
        />
        <button type="submit" className="kb-button kb-button-primary auth-submit" disabled={loading}>
          {loading ? <><Loader size="sm" text="" inline /> Signing in…</> : <>Sign in <ArrowRight size={19} aria-hidden="true" /></>}
        </button>
      </form>
    </AuthLayout>
  );
}
