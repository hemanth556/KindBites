import ModalPresence from "./ModalPresence";
import { AlertCircle, X, RefreshCw } from "lucide-react";

export default function ErrorModal({
  isOpen,
  title = "Something went wrong!",
  message = "We couldn't complete your request. Please try again.",
  onRetry,
  onClose,
  retryLoading = false,
}) {
  return (
    <ModalPresence>{isOpen && (
    <div className="kb-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div className="kb-modal-panel relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

        {/* Close button */}
        <button
          onClick={onClose}
          disabled={retryLoading}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        {/* Error icon */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
          <AlertCircle size={30} className="text-red-600" />
        </div>

        {/* Content */}
        <div className="mt-4 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            {title}
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onClose}
            disabled={retryLoading}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Close
          </button>

          <button
            onClick={onRetry}
            disabled={retryLoading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <RefreshCw
              size={16}
              className={retryLoading ? "animate-spin" : ""}
            />

            {retryLoading ? "Retrying..." : "Try Again"}
          </button>
        </div>
      </div>
    </div>
    )}</ModalPresence>
  );
}