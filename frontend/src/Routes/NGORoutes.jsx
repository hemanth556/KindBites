
import { Routes, Route, Navigate } from "react-router-dom";
import NotFound from "../Pages/NotFound";

import NGOLayout from "../Layouts/NGOLayout";

import NGODashboard from "../Pages/NGO/NGODashboard";
import BrowseDonations from "../Pages/NGO/BrowseDonations";
import MyRequests from "../Pages/NGO/MyRequests";
import ReceivedDonations from "../Pages/NGO/ReceivedDonations";
import Profile from "../Pages/Profile";
import Pickup from "../Pages/NGO/Pickup";
import Volunteers from "../Pages/NGO/Volunteers";
import DistributionHistory from "../Pages/Volunteer/DistributionHistory";

export default function NGORoutes() {
  return (
    <Routes>
      <Route element={<NGOLayout />}>

        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        <Route path="dashboard" element={<NGODashboard />} />
        <Route path="browse" element={<BrowseDonations />} />
        <Route path="requests" element={<MyRequests />} />
        <Route path="received" element={<ReceivedDonations />} />
        <Route path="profile" element={<Profile role="ngo" />} />
        <Route path="pickup" element={<Pickup allowAssignments />} />
        <Route path="volunteers" element={<Volunteers />} />
        <Route path="history" element={<DistributionHistory />} />

        <Route path="*" element={<NotFound />} />

      </Route>
    </Routes>
  );
}
