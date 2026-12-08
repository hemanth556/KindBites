
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { defaultRoleFor } from "../features/auth/roles";
import { ArrowRight, User, Mail, Phone } from "lucide-react";
import toast from "react-hot-toast";

import AuthLayout from "../Components/Auth/AuthLayout";

import FormInput from "../Components/Common/FormInput";
import RoleSelector from "../Components/Auth/RoleSelector";
import PasswordField from "../Components/Auth/PasswordField";
import RoleProfileFields from "../Components/Auth/RoleProfileFields";
import Loader from "../Components/Common/Loader";

import { registerUser } from "../features/auth/authSlice";

export default function RegisterPage() {
  const location = useLocation();
  const requestedRole = new URLSearchParams(location.search).get("role");
  const initialRole = defaultRoleFor(location.state?.from?.pathname, requestedRole);
  return <RegistrationForm key={initialRole} initialRole={initialRole} />;
}

function RegistrationForm({ initialRole }) {
  const dispatch = useDispatch();

  const { registerLoading } = useSelector(
    (state) => state.auth
  );

  const [selectedRole, setSelectedRole] = useState(initialRole);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [profile, setProfile] = useState({});

  // Common fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Role-specific profile fields
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Change role and reset old role-specific data
  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setProfile({});
  };

  // Registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (registerLoading) return;

    // Password validation
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(formData.password).length > 72) {
      toast.error("Password must fit within 72 UTF-8 bytes.");
      return;
    }

    // Prepare API payload
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password,
      role: selectedRole,
      profile: Object.fromEntries(
        Object.entries(profile).map(([key, value]) => [
  key,
  typeof value === "string" ? value.trim() : value,
        ])
      ),
    };

    try {
      const response = await dispatch(
        registerUser(payload)
      ).unwrap();

      toast.success(
        response?.message || "Account created successfully!"
      );

    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : "Registration failed. Please try again."
      );
    }
  };

  return (
    <AuthLayout action="register" role={selectedRole} title="Create your account." description="Choose how you want to take part in local food rescue.">
      <form onSubmit={handleSubmit}>
        <RoleSelector selectedRole={selectedRole} onRoleChange={handleRoleChange} />

        <h2 className="mb-4 text-lg font-bold">Account details</h2>
        <div className="auth-fields">
          <FormInput label="Full name" name="name" autoComplete="name" value={formData.name}
            onChange={handleChange} placeholder="Enter your full name" icon={User} required />
          <FormInput label="Email address" name="email" type="email" autoComplete="email" value={formData.email}
            onChange={handleChange} placeholder="you@example.com" icon={Mail} required />
          <FormInput label="Phone number" name="phone" type="tel" autoComplete="tel" value={formData.phone}
            onChange={handleChange} placeholder="Enter your phone number" icon={Phone} required />
        </div>

        <RoleProfileFields selectedRole={selectedRole} profile={profile} onChange={handleProfileChange} />

        <h2 className="mb-4 text-lg font-bold">Security details</h2>
        <div className="auth-fields">
          <PasswordField label="Password" name="password" value={formData.password}
            onChange={handleChange} placeholder="Create a password" />
          <PasswordField label="Confirm password" name="confirmPassword" value={formData.confirmPassword}
            onChange={handleChange} placeholder="Confirm your password" />
        </div>

        <button type="submit" disabled={registerLoading} className="kb-button kb-button-primary auth-submit">
          {registerLoading
            ? <><Loader size="sm" text="" inline /> Creating account?</>
            : <>Create account <ArrowRight size={19} aria-hidden="true" /></>}
        </button>
      </form>

    </AuthLayout>
  );
}
