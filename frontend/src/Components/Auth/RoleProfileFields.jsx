import {
  Building2,
  MapPin,
  User,
  Phone,
  Briefcase,
  CalendarDays,
  FileText,
} from "lucide-react";

import FormInput from "../Common/FormInput";
export default function RoleProfileFields({
  selectedRole,
  profile,
  onChange,
}) {
  const fields = {
    DONOR: [
      {
        name: "business_name",
        label: "Business Name",
        placeholder: "Enter restaurant / business name",
        icon: Building2,
        required: true,
      },
      {
        name: "business_type",
        label: "Business Type",
        placeholder: "Select business type",
        icon: Briefcase,
        options: ["Restaurant", "Hotel", "Hostel", "Event Organizer", "Other"],
      },
      {
        name: "contact_person",
        label: "Contact Person",
        placeholder: "Enter contact person name",
        icon: User,
      },
      {
        name: "address",
        label: "Address",
        placeholder: "Enter complete address",
        icon: MapPin,
      },
      {
        name: "city",
        label: "City",
        placeholder: "Enter city",
        icon: MapPin,
      },
      {
        name: "state",
        label: "State",
        placeholder: "Enter state",
        icon: MapPin,
      },
      {
        name: "pincode",
        label: "Pincode",
        placeholder: "Enter pincode",
        icon: MapPin,
      },
    ],

    NGO: [
      {
        name: "organization_name",
        label: "Organization Name",
        placeholder: "Enter NGO name",
        icon: Building2,
        required: true,
      },
      {
        name: "registration_number",
        label: "Registration Number",
        placeholder: "Enter registration number",
        icon: FileText,
      },
      {
        name: "representative_name",
        label: "Representative Name",
        placeholder: "Enter representative name",
        icon: User,
      },
      {
        name: "address",
        label: "Address",
        placeholder: "Enter complete address",
        icon: MapPin,
      },
      {
        name: "city",
        label: "City",
        placeholder: "Enter city",
        icon: MapPin,
      },
      {
        name: "state",
        label: "State",
        placeholder: "Enter state",
        icon: MapPin,
      },
      {
        name: "pincode",
        label: "Pincode",
        placeholder: "Enter pincode",
        icon: MapPin,
      },
    ],

    VOLUNTEER: [
      {
        name: "preferred_location",
        label: "Preferred Location",
        placeholder: "Where would you like to volunteer?",
        icon: MapPin,
      },
      {
        name: "availability",
        label: "Availability",
        placeholder: "e.g. Weekends / Evenings",
        icon: CalendarDays,
      },
      {
        name: "emergency_contact",
        label: "Emergency Contact",
        placeholder: "Enter emergency contact number",
        icon: Phone,
      },
      {
        name: "address",
        label: "Address",
        placeholder: "Enter complete address",
        icon: MapPin,
      },
      {
        name: "city",
        label: "City",
        placeholder: "Enter city",
        icon: MapPin,
      },
    ],
  };

  return (
    <div>
      <h2 className="mb-4 text-sm font-semibold text-gray-800">
        {selectedRole === "DONOR"
          ? "Business Details"
          : selectedRole === "NGO"
            ? "Organization Details"
            : "Volunteer Details"}
      </h2>

      <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
        {fields[selectedRole].map((field) => (
          <FormInput
            key={field.name}
            {...field}
            value={profile[field.name] || ""}
            onChange={onChange}
          />
        ))}
      </div>
    </div>
  );
}