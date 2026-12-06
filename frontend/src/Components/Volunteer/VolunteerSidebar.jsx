
import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Search,
    ClipboardList,
    Package,
    History,
    UserRound,
    Heart,
    Truck,
} from "lucide-react";
import logo from "../../assets/kindbites-logo.png";
import LogoutButton from "../Common/LogoutButton";

const menuItems = [
    { name: "Dashboard", path: "/volunteer/dashboard", icon: LayoutDashboard },
    { name: "Browse Donations", path: "/volunteer/browse", icon: Search },
    { name: "My Requests", path: "/volunteer/requests", icon: ClipboardList },
    { name: "Pickups", path: "/volunteer/pickups", icon: Truck },
    { name: "Distribute", path: "/volunteer/distribution", icon: Package },
    { name: "Distribution History", path: "/volunteer/history", icon: History },
    { name: "My Profile", path: "/volunteer/profile", icon: UserRound },
];

export default function VolunteerSidebar({ onNavigate }) {
    const userDetails = useSelector((state) => state.auth);
    const user = userDetails?.user || { name: "Volunteer" };
    return (
        <aside className="flex h-full w-64 flex-col border-r border-gray-100 bg-white">
            <div className="flex h-[74px] items-center border-b border-gray-100 px-6">
                <NavLink to="/">
                    <img
                        src={logo}
                        alt="KindBites"
                        className="h-11 w-auto object-contain"
                    />
                </NavLink>
            </div>

            <div className="flex items-center gap-3 px-5 py-7">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-700 text-white">
                    <UserRound size={20} />
                </div>

                <span className="text-sm font-bold text-gray-800">
                    {user?.name}
                </span>
            </div>

            <nav className="flex-1 space-y-1 px-3">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Menu
                </p>

                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${isActive
                                    ? "bg-green-50 text-green-700"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-green-700"
                                }`
                            }
                        >
                            <Icon size={19} />
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="border-t border-gray-100 p-5">
                <LogoutButton />
                <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
                    <Heart size={16} className="text-green-600" />
                    <span>Making a difference, one meal at a time.</span>
                </div>
            </div>
        </aside>
    );
}
