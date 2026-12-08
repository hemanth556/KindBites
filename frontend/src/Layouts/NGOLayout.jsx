import { ClipboardList, History, LayoutDashboard, PackageCheck, Search, Truck, UserRound, UsersRound } from "lucide-react";
import NGONavbar from "../Components/NGO/NGONavbar";
import PortalLayout from "./PortalLayout";

const navigation = [
  { label: "Dashboard", path: "/ngo/dashboard", icon: LayoutDashboard },
  { label: "Browse Donations", path: "/ngo/browse", icon: Search },
  { label: "My Requests", path: "/ngo/requests", icon: ClipboardList },
  { label: "Pickups", path: "/ngo/pickup", icon: Truck },
  { label: "Volunteers", path: "/ngo/volunteers", icon: UsersRound },
  { label: "Received Donations", path: "/ngo/received", icon: PackageCheck },
  { label: "Distribution History", path: "/ngo/history", icon: History },
  { label: "Profile", path: "/ngo/profile", icon: UserRound },
];

export default function NGOLayout() {
  return <PortalLayout role="NGO" navigation={navigation} Navbar={NGONavbar} />;
}
