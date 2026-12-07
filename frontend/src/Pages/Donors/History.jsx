import ModalPresence from "../../Components/Common/ModalPresence";
import Pagination from "../../Components/Common/Pagination";
import { useMyDonationsQuery } from "../../features/donations/donationsApi";

import { useState } from "react";
import {
    Search,
    Eye,
    Package,
    CheckCircle,
    Clock,
    XCircle,

    RefreshCw,

    MapPin,
    X,
} from "lucide-react";
import Loader from "../../Components/Common/Loader";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1547592180-85f173990554?w=400";

const filters = [
    { label: "All", value: "ALL" },
    { label: "Available", value: "AVAILABLE" },
    { label: "Partially Reserved", value: "PARTIALLY_RESERVED" },
    { label: "Fully Reserved", value: "FULLY_RESERVED" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Expired", value: "EXPIRED" },
    { label: "Cancelled", value: "CANCELLED" },
];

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

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getRemainingQuantity = (donation) => {
    const quantity = Number(donation.quantity || 0);
    const reserved = Number(donation.reserved_quantity || 0);
    const pickedUp = Number(donation.picked_up_quantity || 0);

    return Math.max(0, quantity - reserved - pickedUp);
};

const getDonationImage = (donation) => {
    const images = donation.images || donation.donation_images || [];

    if (!images.length) return FALLBACK_IMAGE;

    const firstImage = images[0];

    return typeof firstImage === "string"
        ? firstImage
        : firstImage.url || firstImage.signedUrl || firstImage.image_url || FALLBACK_IMAGE;
};

function DonationDetailsModal({ donation, onClose }) {
    if (!donation) return null;

    const remaining = getRemainingQuantity(donation);

    return (
        <div
            className="kb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <div
                className="kb-modal-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
                    <h2 className="text-lg font-bold text-gray-800">
                        Donation Details
                    </h2>

                    <button
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-5 p-6">
                    <img
                        src={getDonationImage(donation)}
                        alt={donation.title}
                        className="h-52 w-full rounded-xl object-cover"
                    />

                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-xl font-bold text-gray-900">
                                {donation.title || "Untitled Donation"}
                            </h3>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    statusStyles[donation.status] ||
                                    "bg-gray-100 text-gray-600"
                                }`}
                            >
                                {statusLabels[donation.status] || donation.status}
                            </span>
                        </div>

                        <p className="mt-2 text-sm text-gray-500">
                            {donation.description || "No description available."}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {[
                            ["Category", donation.food_category || "—"],
                            ["Quantity", `${donation.quantity || 0} ${donation.unit || ""}`],
                            ["Reserved", `${donation.reserved_quantity || 0} ${donation.unit || ""}`],
                            ["Collected", `${donation.picked_up_quantity || 0} ${donation.unit || ""}`],
                            ["Remaining", `${remaining} ${donation.unit || ""}`],
                            ["Expiry", formatDate(donation.expiry_at)],
                        ].map(([label, value]) => (
                            <div key={label} className="rounded-xl bg-gray-50 p-3">
                                <p className="text-xs text-gray-400">{label}</p>
                                <p className="mt-1 text-sm font-semibold text-gray-800">
                                    {value}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <MapPin size={16} className="text-green-600" />
                            Pickup Address
                        </div>
                        <p className="text-sm text-gray-600">
                            {donation.pickup_address || "Address not available"}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            {[donation.city, donation.state, donation.pincode]
                                .filter(Boolean)
                                .join(", ")}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-gray-400">Created Date</p>
                            <p className="mt-1 text-sm font-medium text-gray-700">
                                {formatDate(donation.created_at)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-400">Prepared Date</p>
                            <p className="mt-1 text-sm font-medium text-gray-700">
                                {formatDate(donation.prepared_at)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function History() {
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [selectedDonation, setSelectedDonation] = useState(null);

    const query = useMyDonationsQuery({
        page,
        limit: 10,
        search: search.trim(),
        status: activeFilter === "ALL" ? undefined : activeFilter,
    });
    const { currentData, isFetching: loading, error, refetch: fetchDonations } = query;
    const hasLoaded = Boolean(query.data);
    const filteredDonations = currentData?.donations || [];
    const totals = currentData?.summary || {};
    const summary = {
        total: totals.totalDonations || 0,
        active: (totals.available || 0) + (totals.partiallyReserved || 0) + (totals.fullyReserved || 0),
        completed: totals.completed || 0,
        cancelled: (totals.cancelled || 0) + (totals.expired || 0),
    };

    const summaryCards = [
        {
            title: "Total Donations",
            value: summary.total,
            icon: Package,
            color: "bg-green-50 text-green-600",
        },
        {
            title: "Active Donations",
            value: summary.active,
            icon: Clock,
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Completed",
            value: summary.completed,
            icon: CheckCircle,
            color: "bg-emerald-50 text-emerald-600",
        },
        {
            title: "Cancelled / Expired",
            value: summary.cancelled,
            icon: XCircle,
            color: "bg-red-50 text-red-600",
        },
    ];

    if (loading && !hasLoaded) return <Loader text="Loading donation history..." />;

    return (
        <div className="mx-auto max-w-[1500px]">
            {error && <p role="alert" className="mb-4 text-red-700">{error.data?.message || "Unable to load donation history."}</p>}
            {/* Header */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Donation History
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Track all the donations you have shared through KindBites.
                    </p>
                </div>

                <button
                    onClick={fetchDonations}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            {/* Summary Cards */}
            <div className="mb-7 grid grid-cols-2 gap-4 xl:grid-cols-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-xs font-medium text-gray-500 sm:text-sm">
                                        {card.title}
                                    </p>
                                    <h2 className="mt-2 text-2xl font-bold text-gray-900">
                                        {card.value}
                                    </h2>
                                </div>

                                <div className={`rounded-xl p-3 ${card.color}`}>
                                    <Icon size={21} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Main Content */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                {/* Search */}
                <div className="border-b border-gray-100 p-4 sm:p-5">
                    <div className="relative max-w-md">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            placeholder="Search by food name..."
                            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                        />
                    </div>

                    {/* Filters */}
                    <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                        {filters.map((filter) => (
                            <button
                                key={filter.value}
                                onClick={() => { setActiveFilter(filter.value); setPage(1); }}
                                className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${
                                    activeFilter === filter.value
                                        ? "bg-green-600 text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700"
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading && hasLoaded ? <Loader text="Loading donation history..." /> : (
                <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                <th className="px-5 py-4">Food Details</th>
                                <th className="px-5 py-4">Quantity</th>
                                <th className="px-5 py-4">Collected</th>
                                <th className="px-5 py-4">Remaining</th>
                                <th className="px-5 py-4">Created Date</th>
                                <th className="px-5 py-4">Expiry Date</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {filteredDonations.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="py-16 text-center">
                                        <Package size={35} className="mx-auto text-gray-300" />
                                        <p className="mt-3 font-semibold text-gray-700">
                                            No donations found
                                        </p>
                                        <p className="mt-1 text-sm text-gray-400">
                                            Your donations will appear here.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredDonations.map((donation) => (
                                    <tr key={donation.id} className="transition hover:bg-gray-50">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={getDonationImage(donation)}
                                                    alt={donation.title}
                                                    className="h-12 w-12 rounded-lg object-cover"
                                                />
                                                <div className="min-w-0">
                                                    <p className="max-w-[180px] truncate text-sm font-semibold text-gray-800">
                                                        {donation.title}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {donation.food_category || "Food"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-700">
                                            {donation.quantity} {donation.unit}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-700">
                                            {donation.picked_up_quantity || 0} {donation.unit}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-700">
                                            {getRemainingQuantity(donation)} {donation.unit}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {formatDate(donation.created_at)}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {formatDate(donation.expiry_at)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                                                    statusStyles[donation.status] ||
                                                    "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {statusLabels[donation.status] || donation.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedDonation(donation)}
                                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-50"
                                            >
                                                <Eye size={15} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-3 p-4 md:hidden">
                    {filteredDonations.length === 0 ? (
                        <div className="py-10 text-center">
                            <Package size={35} className="mx-auto text-gray-300" />
                            <p className="mt-3 font-semibold text-gray-700">
                                No donations found
                            </p>
                        </div>
                    ) : (
                        filteredDonations.map((donation) => (
                            <div
                                key={donation.id}
                                className="rounded-xl border border-gray-100 p-4"
                            >
                                <div className="flex gap-3">
                                    <img
                                        src={getDonationImage(donation)}
                                        alt={donation.title}
                                        className="h-16 w-16 rounded-lg object-cover"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate text-sm font-bold text-gray-800">
                                            {donation.title}
                                        </h3>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {donation.food_category || "Food"}
                                        </p>
                                        <span
                                            className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                statusStyles[donation.status] ||
                                                "bg-gray-100 text-gray-600"
                                            }`}
                                        >
                                            {statusLabels[donation.status] || donation.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">
                                    <div>
                                        <p className="text-xs text-gray-400">Quantity</p>
                                        <p className="mt-1 text-sm font-semibold text-gray-700">
                                            {donation.quantity} {donation.unit}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">Collected</p>
                                        <p className="mt-1 text-sm font-semibold text-gray-700">
                                            {donation.picked_up_quantity || 0} {donation.unit}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">Remaining</p>
                                        <p className="mt-1 text-sm font-semibold text-gray-700">
                                            {getRemainingQuantity(donation)} {donation.unit}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">Created</p>
                                        <p className="mt-1 text-sm font-semibold text-gray-700">
                                            {formatDate(donation.created_at)}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setSelectedDonation(donation)}
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-green-50 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100"
                                >
                                    <Eye size={16} />
                                    View Details
                                </button>
                            </div>
                        ))
                    )}
                </div>

                </>
                )}

                {/* Footer */}
                {!loading && (
                    <div className="border-t border-gray-100 px-5 py-4">
                        <p className="text-xs text-gray-500">
                            Showing {filteredDonations.length} of {currentData?.pagination?.totalRecords ?? 0} donations
                        </p>
                    </div>
                )}
            </div>

            <Pagination page={page} totalPages={currentData?.pagination?.totalPages} onPage={setPage} loading={loading} />

            <ModalPresence>{selectedDonation && (
                <DonationDetailsModal donation={selectedDonation} onClose={() => setSelectedDonation(null)} />
            )}</ModalPresence>
        </div>
    );
}

export default History;
