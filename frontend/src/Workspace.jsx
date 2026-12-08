import { Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import { store } from "./app/store";
import { getMe } from "./features/auth/authSlice";
import NotFound from "./Pages/NotFound";
import SessionRoute from "./Routes/SessionRoute";
import FullScreenLoader from "./Components/Common/FullScreenLoader";
import AppToaster from "./Components/Common/AppToaster";

const LoginPage = lazy(() => import("./Pages/LoginPage"));
const RegisterPage = lazy(() => import("./Pages/RegisterPage"));
const DonorRoutes = lazy(() => import("./Routes/DonorRoutes"));
const NGORoutes = lazy(() => import("./Routes/NGORoutes"));
const VolunteerRoutes = lazy(() => import("./Routes/VolunteerRoutes"));

function WorkspaceRoutes() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  return (
    <Suspense fallback={<FullScreenLoader text="Loading page…" />}>
      <Routes>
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

export default function Workspace() {
  return (
    <Provider store={store}>
      <WorkspaceRoutes />
      <AppToaster />
    </Provider>
  );
}
