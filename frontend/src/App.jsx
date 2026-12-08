import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import FullScreenLoader from "./Components/Common/FullScreenLoader";
import LandingPage from "./LandingPage/LandingPage";

const Workspace = lazy(() => import("./Workspace"));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={
        <Suspense fallback={<FullScreenLoader text="Loading page…" />}>
          <Workspace />
        </Suspense>
      } />
    </Routes>
  );
}
