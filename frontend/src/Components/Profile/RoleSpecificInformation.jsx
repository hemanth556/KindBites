
import { Building2, UserRound } from "lucide-react";

const roleFields = {
  DONOR: [
    { name: "business_name", label: "Business / Restaurant Name" },
    { name: "business_type", label: "Business Type" },
    { name: "contact_person", label: "Contact Person" },
  ],

  NGO: [
    { name: "organization_name", label: "NGO Name" },
    { name: "registration_number", label: "Registration Number" },
    { name: "representative_name", label: "Authorized Representative" },
  ],

  VOLUNTEER: [
    { name: "availability", label: "Availability" },
    { name: "preferred_location", label: "Preferred Service Location" },
    { name: "emergency_contact", label: "Emergency Contact" },
  ],
};

export default function RoleSpecificInformation({
  role,
  profile,
  onChange,
}) {
  const normalizedRole = role?.toUpperCase();
  const fields = roleFields[normalizedRole] || [];

  const handleChange = (e) => {
    onChange({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-green-50 p-2 text-green-600">
          {normalizedRole === "VOLUNTEER" ? (
            <UserRound size={20} />
          ) : (
            <Building2 size={20} />
          )}
        </div>

        <div>
          <h2 className="font-semibold capitalize text-gray-800">
            {normalizedRole?.toLowerCase()} Information
          </h2>

          <p className="text-xs text-gray-500">
            Manage your {normalizedRole?.toLowerCase()} account details
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name}>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              {field.label}
            </label>

            <input
              name={field.name}
              value={profile[field.name] || ""}
              onChange={handleChange}
              placeholder={`Enter ${field.label.toLowerCase()}`}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
