import ModalPresence from "./ModalPresence";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LogOut, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import authService from "../../services/authService";
import { clearAuth } from "../../features/auth/authSlice";

export default function LogoutButton() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (loading) return;

    setLoading(true);
    try {
      await authService.logout();
      dispatch(clearAuth());
      navigate("/login", { replace: true });
      toast.success("You have been logged out.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Could not log out. Please try again."
      );
    } finally {
      setConfirmOpen(false);
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
      >
        <LogOut size={18} />
        Logout
      </button>

      <ModalPresence>{confirmOpen && (
        <div
          className="kb-modal-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !loading) {
              setConfirmOpen(false);
            }
          }}
        >
          <section
            className="kb-modal-panel w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-red-50 p-2 text-red-600">
                <LogOut size={20} />
              </div>
              <div>
                <h2 id="logout-title" className="text-lg font-bold text-gray-900">
                  Confirm logout
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Are you sure you want to log out of your account?
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {loading && <LoaderCircle size={16} className="animate-spin" />}
                {loading ? "Logging out..." : "Yes, log out"}
              </button>
            </div>
          </section>
        </div>
      )}</ModalPresence>
    </>
  );
}
