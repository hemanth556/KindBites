
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Search,
    ClipboardList,
    PackageCheck,
    UserRound,
    Leaf,
    Truck,
    Handshake,
} from "lucide-react";

import logo from "../../assets/kindbites-logo.png";
import LogoutButton from "../Common/LogoutButton";
import { useSelector } from "react-redux";

const menuItems = [
    {
        title: "Dashboard",
        path: "/ngo/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "Browse Donations",
        path: "/ngo/browse",
        icon: Search,
    },
    {
        title: "My Requests",
        path: "/ngo/requests",
        icon: ClipboardList,
    },
    {
  title: "Pickup",
  path: "/ngo/pickup",
  icon: Truck,
},
    {
        title: "Received Donations",
        path: "/ngo/received",
        icon: PackageCheck,
    },
    {
        title: "Distribution History",
        path: "/ngo/history",
        icon: Handshake,
    },
    {
        title: "Profile",
        path: "/ngo/profile",
        icon: UserRound,
    },
];

function NGOSidebar({ onNavigate }) {
    const userDetails = useSelector((state) => state.auth);
    const user = userDetails?.user || { name: "NGO User" };
    return (
        <aside className="flex h-full min-h-screen w-full shrink-0 flex-col border-r border-gray-200 bg-white md:w-60">

            {/* Logo */}
            <div className="flex h-[74px] items-center border-b border-gray-100 px-6">
                <NavLink to="/">
                    <img
                        src={logo}
                        alt="KindBites"
                        className="h-11 w-auto object-contain"
                    />
                </NavLink>
            </div>

            {/* User Role */}
            <div className="flex items-center gap-3 px-5 py-7">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-700 text-white">
                    <UserRound size={20} />
                </div>

                <span className="text-sm font-bold text-gray-800">
                   {user?.name}
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 px-3">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.title}
                            to={item.path}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-all ${isActive
                                    ? "bg-green-600 text-white shadow-sm"
                                    : "text-gray-600 hover:bg-green-50 hover:text-green-700"
                                }`
                            }
                        >
                            <Icon size={19} strokeWidth={2} />
                            {item.title}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Logout and Branding */}
            <div className="border-t border-gray-100 px-5 py-5">
                <LogoutButton />
                <div className="mt-5 flex items-center gap-2 text-xs text-gray-400">
                    <Leaf size={15} className="text-green-600" />
                    Share Food, Spread Kindness.
                </div>
            </div>

        </aside>
    );
}

export default NGOSidebar;
