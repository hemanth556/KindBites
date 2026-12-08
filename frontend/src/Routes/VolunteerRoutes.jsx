
import { Routes, Route, Navigate } from "react-router-dom";
import NotFound from "../Pages/NotFound";
import VolunteerLayout from "../Layouts/VolunteerLayout";
import RequesterDashboard from "../Pages/RequesterDashboard";
import BrowseDonations from "../Pages/NGO/BrowseDonations";
import MyRequests from "../Pages/NGO/MyRequests";
import DistributionHistory from "../Pages/Volunteer/DistributionHistory";
import MyAssignments from "../Pages/Volunteer/MyAssignments";
import JoinNGO from "../Pages/Volunteer/JoinNGO";
import Profile from "../Pages/Profile";
import Pickup from "../Pages/NGO/Pickup";
import ReceivedDonations from "../Pages/NGO/ReceivedDonations";

export default function VolunteerRoutes() {
    return (
        <Routes>
            <Route element={<VolunteerLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<RequesterDashboard role="volunteer" />} />
                <Route path="assignments" element={<MyAssignments />} />
                <Route path="join" element={<JoinNGO />} />
                <Route path="browse" element={<BrowseDonations />} />
                <Route path="requests" element={<MyRequests />} />
                <Route path="pickups" element={<Pickup />} />
                <Route path="history" element={<DistributionHistory />} />
                <Route path="profile" element={<Profile role="volunteer" />} />
                <Route path="distribution" element={<ReceivedDonations />} />
              <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}
