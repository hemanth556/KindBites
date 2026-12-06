import { Utensils, Building2, Bike } from "lucide-react";

const roles = [
  {
    id: "DONOR",
    title: "Donor",
    subtitle: "Restaurant / Hostel / Event",
    icon: Utensils,
  },
  {
    id: "NGO",
    title: "NGO",
    subtitle: "Organization",
    icon: Building2,
  },
  {
    id: "VOLUNTEER",
    title: "Volunteer",
    subtitle: "Delivery & Support",
    icon: Bike,
  },
];

export default function RoleSelector({ selectedRole, onRoleChange }) {
  return (
    <div className="mb-7">
      <h2 className="mb-3 text-sm font-semibold text-gray-800">
        Register As
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.id;

          return (
            <button
              key={role.id}
              type="button"
              onClick={() => onRoleChange(role.id)}
              className={`flex flex-col items-center rounded-xl border-2 px-3 py-5 text-center transition ${
                isSelected
                  ? "border-green-600 bg-green-50 text-green-800"
                  : "border-gray-200 text-gray-600 hover:border-green-300"
              }`}
            >
              <Icon
                size={25}
                className={isSelected ? "text-green-700" : "text-gray-500"}
              />

              <span className="mt-2 font-bold">{role.title}</span>

              <span className="mt-1 text-xs text-gray-500">
                {role.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}