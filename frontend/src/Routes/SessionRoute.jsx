import { Navigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import FullScreenLoader from "../Components/Common/FullScreenLoader";
import { getMe } from "../features/auth/authSlice";
import { destinationFor } from "../features/auth/roles";

export default function SessionRoute({ role, children }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, sessionStatus, sessionError } = useSelector((state) => state.auth);

  if (sessionStatus === "idle" || sessionStatus === "checking") {
    return <FullScreenLoader text="Checking your session…" />;
  }

  if (!role) {
    return user ? <Navigate replace to={destinationFor(user.role, location.state?.from)} /> : children;
  }

  if (sessionStatus === "error") {
    return (
      <main className="mx-auto max-w-lg p-8 text-center">
        <p role="alert" className="text-red-700">{sessionError}</p>
        <button type="button" onClick={() => dispatch(getMe())} className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-white">Try again</button>
      </main>
    );
  }

  if (!user) return <Navigate replace to="/login" state={{ from: location }} />;
  if (user.role !== role) return <Navigate replace to={destinationFor(user.role)} />;
  return children;
}
