import { ClipboardList, Handshake, History, LayoutDashboard, PlusSquare, Truck, UserRound } from "lucide-react";
import DonorNavbar from "../Components/Donors/DonorNavbar";
import PortalLayout from "./PortalLayout";

const navigation = [
  { label: "Dashboard", path: "/donor/dashboard", icon: LayoutDashboard },
  { label: "Add Donation", path: "/donor/create", icon: PlusSquare },
  { label: "My Donations", path: "/donor/donations", icon: ClipboardList },
  { label: "Pickup Requests", path: "/donor/requests", icon: Handshake },
  { label: "Pickups", path: "/donor/pickup", icon: Truck },
  { label: "Donation History", path: "/donor/history", icon: History },
  { label: "Profile", path: "/donor/profile", icon: UserRound },
];

export default function DonorLayout() {
  return <PortalLayout role="Donor" navigation={navigation} Navbar={DonorNavbar} />;
}
