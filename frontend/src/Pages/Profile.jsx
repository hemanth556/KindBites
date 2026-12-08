
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import ProfileHeader from "../Components/Profile/ProfileHeader";
import PersonalInformation from "../Components/Profile/PersonalInformation";
import ContactInformation from "../Components/Profile/ContactInformation";
import RoleSpecificInformation from "../Components/Profile/RoleSpecificInformation";

import profileService from "../services/profileService";
import { updateAuthUser } from "../features/auth/authSlice";
import Loader from "../Components/Common/Loader";

export default function Profile({ role: roleProp = "VOLUNTEER" }) {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);

  const role = authUser?.role || roleProp.toUpperCase();

  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    profileService.getProfile(controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          if (!response?.user) throw new Error("Profile is unavailable.");
          setProfile({ ...response.user, ...response.profile });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadError(error.response?.data?.message || "Failed to load your profile.");
        }
      });
    return () => controller.abort();
  }, [loadAttempt]);

  // UPDATE LOCAL FORM STATE
  const handleChange = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  // UPDATE PROFILE
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
      };

      // Common address fields
      const commonFields =
        role === "VOLUNTEER"
          ? ["address", "city"]
          : ["address", "city", "state", "pincode"];

      commonFields.forEach((field) => {
        payload[field] = profile[field] || "";
      });

      // Role-specific fields
      const roleFields = {
        DONOR: [
          "business_name",
          "business_type",
          "contact_person",
        ],

        NGO: [
          "organization_name",
          "registration_number",
          "representative_name",
        ],

        VOLUNTEER: [
          "preferred_location",
          "availability",
          "emergency_contact",
        ],
      };

      roleFields[role]?.forEach((field) => {
        payload[field] = profile[field] || "";
      });

      const response = await profileService.updateProfile(payload);
      dispatch(updateAuthUser({ ...response.user, profile: response.profile }));

      setProfile({
        ...response.user,
        ...response.profile,
      });

      toast.success(
        response.message || "Profile updated successfully!"
      );

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-red-700">{loadError}</p>
        <button
          type="button"
          className="rounded-lg bg-green-600 px-4 py-2 text-white"
          onClick={() => {
            setLoadError("");
            setLoadAttempt((attempt) => attempt + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }
  if (!profile) return <Loader text="Loading profile..." />;

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your personal information and account preferences.
        </p>
      </div>

      {/* Profile Header */}
      <ProfileHeader
        profile={profile}
        role={role}
        photoUrl={authUser?.profile_photo_url}
        hasPhoto={authUser?.has_profile_photo}
      />

      <form onSubmit={handleSave} className="space-y-6">

        {/* Personal Information */}
        <PersonalInformation
          profile={profile}
          onChange={handleChange}
        />

        {/* Contact Information */}
        <ContactInformation
          role={role}
          profile={profile}
          onChange={handleChange}
        />

        {/* Role Specific Information */}
        <RoleSpecificInformation
          role={role}
          profile={profile}
          onChange={handleChange}
        />

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? (
              <>
                <Loader size="sm" text="" inline />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
