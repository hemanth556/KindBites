import { useId } from "react";

export default function FormInput({
    label,
    name,
    value,
    onChange,
    placeholder,
    icon: Icon,
    type = "text",
    autoComplete,
    required = false,
    options,
}) {
    const id = useId();
    const inputClass =
        "w-full rounded-xl border border-gray-300 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100";

    return (
        <div className="mb-5">
            <label htmlFor={id} className="mb-2 block text-sm font-semibold text-gray-800">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <div className="relative">
                {Icon && (
                    <Icon
                        size={19}
                        aria-hidden="true"
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                )}

                {options ? (
                    <select
                        id={id}
                        autoComplete={autoComplete}
                        name={name}
                        value={value}
                        onChange={onChange}
                        required={required}
                        className={inputClass}
                    >
                        <option value="">Select {label}</option>

                        {options.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                ) : type === "textarea" ? (
                    <textarea
                        id={id}
                        autoComplete={autoComplete}
                        name={name}
                        value={value}
                        onChange={onChange}
                        placeholder={placeholder}
                        required={required}
                        rows={3}
                        className={`${inputClass} resize-none`}
                    />
                ) : (
                    <input
                        type={type}
                        id={id}
                        autoComplete={autoComplete}
                        name={name}
                        value={value}
                        onChange={onChange}
                        placeholder={placeholder}
                        required={required}
                        className={inputClass}
                    />
                )}
            </div>
        </div>
    );
}