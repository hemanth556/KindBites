
import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { User, Mail, Phone } from "lucide-react";
import toast from "react-hot-toast";

import logo from "../assets/kindbites-logo.png";

import FormInput from "../Components/Common/FormInput";
import RoleSelector from "../Components/Auth/RoleSelector";
import PasswordField from "../Components/Auth/PasswordField";
import RoleProfileFields from "../Components/Auth/RoleProfileFields";
import Loader from "../Components/Common/Loader";

import { registerUser } from "../features/auth/authSlice";

export default function RegisterPage() {
  const dispatch = useDispatch();

  const { registerLoading } = useSelector(
    (state) => state.auth
  );

  const [selectedRole, setSelectedRole] = useState("DONOR");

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
    <div className="min-h-screen bg-[#f7faf7] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl">

        {/* Logo */}
        <div className="flex justify-center mb-6">
          <Link to="/">
            <img
              src={logo}
              alt="KindBites"
              className="h-16 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Create Your Account
          </h1>

          <p className="mt-2 text-gray-500">
            Join KindBites and help reduce food waste
          </p>
        </div>

        {/* Registration Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:p-9">

          <form onSubmit={handleSubmit}>

            {/* Role Selector */}
            <RoleSelector
              selectedRole={selectedRole}
              onRoleChange={handleRoleChange}
            />

            {/* Account Details */}
            <h2 className="mb-4 text-sm font-semibold text-gray-800">
              Account Details
            </h2>

            <FormInput
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              icon={User}
              required
            />

            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              icon={Mail}
              required
            />

            <FormInput
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              icon={Phone}
              required
            />

            {/* Role-specific Details */}
            <RoleProfileFields
              selectedRole={selectedRole}
              profile={profile}
              onChange={handleProfileChange}
            />

            {/* Password */}
            <h2 className="mb-4 mt-2 text-sm font-semibold text-gray-800">
              Security Details
            </h2>

            <PasswordField
              label="Password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
            />

            <PasswordField
              label="Confirm Password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
            />

            {/* Submit */}
            <button
              type="submit"
              disabled={registerLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-3.5 font-semibold text-white shadow-md transition hover:bg-green-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {registerLoading ? (
                <>
                  <Loader size="sm" text="" inline />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>

          </form>

          {/* Login Link */}
          <div className="mt-7 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-green-700 underline underline-offset-2 hover:text-green-800"
            >
              Login
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-400">
          © 2026 KindBites. Share Food, Spread Kindness.
        </p>

      </div>
    </div>
  );
}
