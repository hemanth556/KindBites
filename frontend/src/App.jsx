import { Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { useDispatch } from "react-redux";
import { getMe } from "./features/auth/authSlice";
import LandingPage from "./LandingPage/LandingPage";
import NotFound from "./Pages/NotFound";
import SessionRoute from "./Routes/SessionRoute";
import FullScreenLoader from "./Components/Common/FullScreenLoader";

const LoginPage = lazy(() => import("./Pages/LoginPage"));
const RegisterPage = lazy(() => import("./Pages/RegisterPage"));
const DonorRoutes = lazy(() => import("./Routes/DonorRoutes"));
const NGORoutes = lazy(() => import("./Routes/NGORoutes"));
const VolunteerRoutes = lazy(() => import("./Routes/VolunteerRoutes"));

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  return (
    <Suspense fallback={<FullScreenLoader text="Loading page?" />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<SessionRoute><LoginPage /></SessionRoute>} />
        <Route path="/register" element={<SessionRoute><RegisterPage /></SessionRoute>} />
        <Route path="/donor/*" element={<SessionRoute role="DONOR"><DonorRoutes /></SessionRoute>} />
        <Route path="/ngo/*" element={<SessionRoute role="NGO"><NGORoutes /></SessionRoute>} />
        <Route path="/volunteer/*" element={<SessionRoute role="VOLUNTEER"><VolunteerRoutes /></SessionRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
