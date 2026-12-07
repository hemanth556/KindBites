import { useId, useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder,
  autoComplete = "new-password",
}) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="mb-5">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-gray-800">
        {label} <span className="text-red-500">*</span>
      </label>

      <div className="relative">
        <Lock
          size={19}
          aria-hidden="true"
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          id={id}
          autoComplete={autoComplete}
          type={showPassword ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          minLength={autoComplete === "new-password" ? 8 : undefined}
          required
          className="w-full rounded-xl border border-gray-300 bg-white py-3.5 pl-11 pr-12 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>
  );
}