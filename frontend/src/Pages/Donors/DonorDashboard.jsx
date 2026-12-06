import { useMyDonationsQuery, useDonorRequestsQuery } from "../../features/donations/donationsApi";

import { Link } from "react-router-dom";
import {
    Plus,
    Clock3,
    HandHeart,
    PackageCheck,
    RefreshCw,
    Package,
} from "lucide-react";

import Loader from "../../Components/Common/Loader";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1547592180-85f173990554?w=500&q=85";

const getDonationImage = (donation) => {
    const images = donation.images || donation.donation_images || [];

    if (!images.length) return FALLBACK_IMAGE;

    const firstImage = images[0];

    return typeof firstImage === "string"
        ? firstImage
        : firstImage.url ||
          firstImage.signedUrl ||
          firstImage.image_url ||
          FALLBACK_IMAGE;
};

const getTimeAgo = (date) => {
    if (!date) return "Recently posted";

    const difference = Date.now() - new Date(date).getTime();

    if (Number.isNaN(difference) || difference < 0) {
        return "Recently posted";
    }

    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `Posted ${minutes} min ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `Posted ${hours} hours ago`;

    const days = Math.floor(hours / 24);

    if (days === 1) return "Posted yesterday";

    return `Posted ${days} days ago`;
};

const statusStyles = {
    AVAILABLE: "bg-green-100 text-green-700",
    PARTIALLY_RESERVED: "bg-blue-100 text-blue-700",
    FULLY_RESERVED: "bg-purple-100 text-purple-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
    EXPIRED: "bg-orange-100 text-orange-700",
    CANCELLED: "bg-red-100 text-red-700",
};

const statusLabels = {
    AVAILABLE: "Available",
    PARTIALLY_RESERVED: "Partially Reserved",
    FULLY_RESERVED: "Fully Reserved",
    COMPLETED: "Completed",
    EXPIRED: "Expired",
    CANCELLED: "Cancelled",
};

function DonorDashboard() {
    const donationsQuery = useMyDonationsQuery({ page: 1, limit: 3 });
    const requestsQuery = useDonorRequestsQuery({ page: 1, limit: 1, status: "PENDING" });
    const donations = donationsQuery.currentData?.donations || [];
    const loading = donationsQuery.isFetching || requestsQuery.isFetching;
    const hasLoaded = donationsQuery.currentData || requestsQuery.currentData;
    const error = donationsQuery.error || requestsQuery.error;
    const totalDonations = donationsQuery.currentData?.pagination?.totalRecords ?? 0;
    const pickedUp = donationsQuery.currentData?.summary?.completed ?? 0;
    const pendingRequests = requestsQuery.currentData?.pagination?.totalRecords ?? 0;
    const fetchDashboardData = () => Promise.all([donationsQuery.refetch(), requestsQuery.refetch()]);

    const stats = [
        {
            title: "Total Donations",
            value: totalDonations,
            icon: Package,
            color: "text-green-600",
            bg: "bg-green-50",
        },
        {
            title: "Picked Up",
            value: pickedUp,
            icon: PackageCheck,
            color: "text-green-600",
            bg: "bg-green-50",
        },
        {
            title: "Pending Requests",
            value: pendingRequests,
            icon: HandHeart,
            color: "text-orange-500",
            bg: "bg-orange-50",
        },
    ];

    const recentDonations = [...donations]
        .sort(
            (a, b) =>
                new Date(b.created_at || 0) -
                new Date(a.created_at || 0)
        )
        .slice(0, 3);

    if (loading && !hasLoaded) return <Loader text="Loading dashboard..." />;

    return (
        <div className="mx-auto max-w-[1500px]">

            {error && <p role="alert" className="mb-4 text-red-700">{error.data?.message || "Unable to load the donor dashboard."}</p>}
            {/* Welcome Section */}
            <section className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px]">
                        Donor Dashboard
                    </h1>

                    <p className="mt-2 text-base font-medium text-gray-600">
                        Welcome back 👋
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={fetchDashboardData}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <Link
                        to="/donor/create"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
                    >
                        <Plus size={19} strokeWidth={2.5} />
                        Add Donation
                    </Link>
                </div>
            </section>

            {/* Statistics */}
            <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg}`}
                                >
                                    <Icon
                                        size={21}
                                        className={stat.color}
                                    />
                                </div>
                            </div>

                            <h2 className="mt-3 text-3xl font-bold text-gray-900">
                                {stat.value}
                            </h2>

                            <p className="mt-1 text-sm font-medium text-gray-500">
                                {stat.title}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Recent Donations */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Recent Donations
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Keep track of your recently listed food donations.
                        </p>
                    </div>

                    <Link
                        to="/donor/donations"
                        className="text-sm font-semibold text-green-700 hover:text-green-800"
                    >
                        View All →
                    </Link>
                </div>

                <div className="divide-y divide-gray-100">

                    {loading && hasLoaded ? <Loader text="Refreshing dashboard..." /> : recentDonations.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <Package
                                size={40}
                                className="mx-auto text-gray-300"
                            />

                            <h3 className="mt-3 font-semibold text-gray-800">
                                No donations yet
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Start sharing food with people who need it.
                            </p>

                            <Link
                                to="/donor/create"
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                            >
                                <Plus size={16} />
                                Add Your First Donation
                            </Link>
                        </div>
                    ) : (
                        recentDonations.map((donation) => (
                            <div
                                key={donation.id}
                                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:px-6"
                            >
                                {/* Food Image */}
                                <img
                                    src={getDonationImage(donation)}
                                    alt={donation.title}
                                    className="h-28 w-full rounded-xl object-cover sm:h-[100px] sm:w-44"
                                />

                                {/* Donation Information */}
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-base font-bold text-gray-900">
                                        {donation.title}
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-600">
                                        Qty: {donation.quantity} {donation.unit}
                                    </p>

                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <span className="text-sm text-gray-600">
                                            Status:
                                        </span>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                statusStyles[donation.status] ||
                                                "bg-gray-100 text-gray-600"
                                            }`}
                                        >
                                            {statusLabels[donation.status] ||
                                                donation.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Posted Time */}
                                <p className="flex items-center gap-2 text-sm text-gray-500 sm:self-start sm:pt-2">
                                    <Clock3 size={15} />
                                    {getTimeAgo(donation.created_at)}
                                </p>
                            </div>
                        ))
                    )}

                </div>

                <div className="border-t border-gray-100 px-5 py-4 text-center sm:px-6">
                    <Link
                        to="/donor/donations"
                        className="text-sm font-semibold text-green-700 hover:text-green-800"
                    >
                        View All Donations →
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-7 text-center text-xs text-gray-400">
                © 2026 KindBites. Share Food, Spread Kindness.
            </footer>

        </div>
    );
}

export default DonorDashboard;
