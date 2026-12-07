import ModalPresence from "../../Components/Common/ModalPresence";
import { useMyRequestsQuery } from "../../features/donations/donationsApi";

import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  AlertCircle,
  MessageSquare,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowDownUp,
} from "lucide-react";

import Loader from "../../Components/Common/Loader";
import donationService from "../../services/donationService";

const statusConfig = {
  PENDING: {
    label: "Pending Approval",
    className: "bg-amber-50 text-amber-700",
    icon: Clock,
  },
  APPROVED: {
    label: "Approved",
    className: "bg-blue-50 text-blue-700",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-50 text-red-700",
    icon: XCircle,
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-gray-100 text-gray-600",
    icon: X,
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-green-50 text-green-700",
    icon: CheckCircle2,
  },
  NOT_COLLECTED: {
    label: "Not Collected",
    className: "bg-orange-50 text-orange-700",
    icon: AlertCircle,
  },
};

const filters = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Cancelled",
  "Completed",
  "Not Collected",
];

const filterStatus = {
  Pending: "PENDING",
  Approved: "APPROVED",
  Rejected: "REJECTED",
  Cancelled: "CANCELLED",
  Completed: "COMPLETED",
  "Not Collected": "NOT_COLLECTED",
};

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "Not specified";

  // PostgreSQL TIME values may arrive as HH:mm:ss strings.
  if (/^\d{2}:\d{2}/.test(value)) {
    const [hours, minutes] = value.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const mapRequest = (request) => {
  const donation = request.donation || {};

  return {
    ...request,
    food: donation.title || "Food Donation",
    donor:
      donation.donor?.business_name ||
      donation.donor?.name ||
      "Unknown Donor",
    servings: request.quantity,
    date: formatDate(donation.pickup_start_time),
    time: formatTime(donation.pickup_start_time),
    location:
      donation.city ||
      donation.pickup_address ||
      "Location not available",
    requestedOn: formatDate(request.created_at),
    message: request.message || "",
  };
};

export default function MyRequests() {

  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const limit = 10;
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedRequest, setSelectedRequest] = useState(null);

  const [cancelling, setCancelling] = useState(false);
  const [actionError, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const query = useMyRequestsQuery({
    page,
    limit,
    search: debouncedSearch,
    sort,
    status: filterStatus[activeFilter],
  });
  const requests = (query.currentData?.requests || []).map(mapRequest);
  const pagination = query.currentData?.pagination || { currentPage: page, limit, totalRecords: 0, totalPages: 0 };
  const loading = query.isFetching;
  const hasLoaded = Boolean(query.data);
  const refreshing = hasLoaded && loading;
  const error = actionError || (query.error && (query.error.data?.message || "Unable to load pickup requests."));
  const fetchRequests = query.refetch;

  // Search
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // Status filter
  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setPage(1);
  };

  // Sorting
  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  // Cancel pickup request
  const handleCancelRequest = async () => {
    if (!selectedRequest || cancelling) return;

    try {
      setCancelling(true);
      setError("");

      await donationService.cancelPickupRequest(selectedRequest.id);

      setSelectedRequest(null);

      // Refresh current page after cancellation
    } catch (err) {
      console.error("Cancel pickup request error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to cancel this request. Please try again."
      );
    } finally {
      setCancelling(false);
    }
  };

  // Current page counts
  const counts = {
    total: pagination.totalRecords,
    pending: requests.filter((r) => r.status === "PENDING").length,
    approved: requests.filter((r) => r.status === "APPROVED").length,
    completed: requests.filter((r) => r.status === "COMPLETED").length,
  };

  if (loading && !hasLoaded) {
    return <Loader text="Loading your requests..." />;
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      {/* Heading */}
      <section className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px]">
            My Requests
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Track and manage your food pickup requests
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchRequests()}
          disabled={refreshing || loading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchRequests()}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="mb-7 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Requests"
          value={counts.total}
          icon={Package}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Pending (This Page)"
          value={counts.pending}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Approved (This Page)"
          value={counts.approved}
          icon={CheckCircle2}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Completed (This Page)"
          value={counts.completed}
          icon={CheckCircle2}
          color="bg-purple-50 text-purple-600"
        />
      </section>

      {/* Search and Sorting */}
      <section className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search food, donor or location..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="relative w-full sm:w-48">
          <ArrowDownUp
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-600 outline-none focus:border-green-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </section>

      {/* Status Filters */}
      <section className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => handleFilterChange(filter)}
            className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              activeFilter === filter
                ? "bg-green-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {filter}
          </button>
        ))}
      </section>

      {/* Request List */}
      <section className="space-y-4">
        {loading && hasLoaded ? (
          <Loader text="Loading your requests..." />
        ) : requests.length > 0 ? (
          requests.map((request) => {
            const config =
              statusConfig[request.status] || {
                label: request.status || "Unknown Status",
                className: "bg-gray-100 text-gray-600",
                icon: AlertCircle,
              };

            const StatusIcon = config.icon;

            return (
              <article
                key={request.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Request Information */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-gray-900">
                        {request.food}
                      </h2>

                      <span
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
                      >
                        <StatusIcon size={14} />
                        {config.label}
                      </span>
                    </div>

                    <p className="mb-4 text-sm text-gray-500">
                      Donor:{" "}
                      <span className="font-semibold text-gray-700">
                        {request.donor}
                      </span>
                    </p>

                    <div className="grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2 xl:grid-cols-4">
                      <InfoItem
                        icon={Users}
                        label={`${request.servings} servings`}
                      />

                      <InfoItem
                        icon={CalendarDays}
                        label={request.date}
                      />

                      <InfoItem
                        icon={Clock3}
                        label={request.time}
                      />

                      <InfoItem
                        icon={MapPin}
                        label={request.location}
                      />
                    </div>

                    <div className="mt-4 flex items-start gap-2 rounded-lg bg-gray-50 p-3">
                      <MessageSquare
                        size={16}
                        className="mt-0.5 shrink-0 text-gray-400"
                      />

                      <div>
                        <p className="text-xs font-semibold text-gray-700">
                          Your message to donor
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {request.message || "No message provided"}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-gray-400">
                      Requested on {request.requestedOn}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-col gap-2 lg:w-44">
                    {request.status === "PENDING" ? (
                      <button
                        type="button"
                        onClick={() => setSelectedRequest(request)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <X size={16} />
                        Cancel Pickup
                      </button>
                    ) : (
                      <span className="px-3 py-2 text-center text-xs text-gray-400">
                        No actions available
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <Package size={40} className="mx-auto text-gray-300" />

            <h3 className="mt-4 text-lg font-semibold text-gray-800">
              No requests found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {pagination.totalRecords === 0
                ? "You haven't made any pickup requests yet."
                : "Try changing your search or selected filter."}
            </p>
          </div>
        )}
      </section>

      {/* Pagination */}
      {(page > 1 || pagination.totalPages > 1) && (
        <section className="mt-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {(page - 1) * limit + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-gray-800">
              {Math.min(page * limit, pagination.totalRecords)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {pagination.totalRecords}
            </span>{" "}
            requests
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-sm font-semibold text-gray-700">
              {page} / {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() =>
                setPage((prev) =>
                  Math.min(pagination.totalPages, prev + 1)
                )
              }
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </section>
      )}

      {/* Cancellation Confirmation Modal */}
      <ModalPresence>{selectedRequest && (
        <div
          className="kb-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!cancelling) setSelectedRequest(null);
          }}
        >
          <div
            className="kb-modal-panel w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Cancel Pickup Request
              </h2>

              <button
                type="button"
                disabled={cancelling}
                onClick={() => setSelectedRequest(null)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 flex items-start gap-3 rounded-xl bg-red-50 p-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <p className="text-sm text-red-700">
                Are you sure you want to cancel your pickup request for{" "}
                <strong>{selectedRequest.food}</strong>?
                The requested quantity will be released back to the donation.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setSelectedRequest(null)}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Request
              </button>

              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelRequest}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling && (
                  <RefreshCw size={16} className="animate-spin" />
                )}

                {cancelling ? "Cancelling..." : "Yes, Cancel Pickup"}
              </button>
            </div>
          </div>
        </div>
      )}</ModalPresence>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-gray-500 sm:text-sm">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={16} className="shrink-0 text-gray-400" />
      <span>{label}</span>
    </div>
  );
}
