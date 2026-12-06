
import { LoaderCircle } from "lucide-react";

export default function FullScreenLoader({
  text = "Loading...",
}) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/60 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-white/90 px-10 py-8 shadow-xl">
        <LoaderCircle
          size={42}
          className="animate-spin text-green-700"
          strokeWidth={2.5}
        />

        <div className="text-center">
          <p className="text-base font-semibold text-gray-800">
            {text}
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Please wait a moment...
          </p>
        </div>
      </div>
    </div>
  );
}
