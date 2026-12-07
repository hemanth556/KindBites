import { Utensils, Building2, Bike, Check } from "lucide-react";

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

export default function RoleSelector({ selectedRole, onRoleChange, label = "Register as" }) {
  return (
    <fieldset className="mb-7">
      <legend className="mb-3 text-sm font-semibold">{label}</legend>

      <div className="auth-roles">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.id;

          return (
            <button
              key={role.id}
              type="button"
              onClick={() => onRoleChange(role.id)}
              aria-pressed={isSelected}
              className="auth-role"
            >
              <Icon size={22} aria-hidden="true" />
              <span>{role.title}</span>
              <small>{role.subtitle}</small>
              {isSelected && <Check className="auth-role-check" size={15} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}