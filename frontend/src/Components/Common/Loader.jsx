import { LoaderCircle } from "lucide-react";

export default function Loader({
  size = "md",
  fullScreen = false,
  text = "Loading...",
}) {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-7 w-7",
    lg: "h-10 w-10",
  };

  return (
    <div
      className={`flex items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen" : "py-8"
      }`}
    >
      <LoaderCircle
        className={`animate-spin text-green-600 ${sizes[size]}`}
      />

      {text && (
        <p className="text-sm font-medium text-gray-600">
          {text}
        </p>
      )}
    </div>
  );
}