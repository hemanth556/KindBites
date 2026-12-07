import { ClipboardList, History, LayoutDashboard, Package, Search, Truck, UserRound } from "lucide-react";
import VolunteerNavbar from "../Components/Volunteer/VolunteerNavbar";
import PortalLayout from "./PortalLayout";

const navigation = [
  { label: "Dashboard", path: "/volunteer/dashboard", icon: LayoutDashboard },
  { label: "Browse Donations", path: "/volunteer/browse", icon: Search },
  { label: "My Requests", path: "/volunteer/requests", icon: ClipboardList },
  { label: "Pickups", path: "/volunteer/pickups", icon: Truck },
  { label: "Distribute", path: "/volunteer/distribution", icon: Package },
  { label: "Distribution History", path: "/volunteer/history", icon: History },
  { label: "Profile", path: "/volunteer/profile", icon: UserRound },
];

export default function VolunteerLayout() {
  return <PortalLayout role="Volunteer" navigation={navigation} Navbar={VolunteerNavbar} />;
}
