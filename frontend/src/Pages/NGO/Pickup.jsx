import ModalPresence from "../../Components/Common/ModalPresence";
import VolunteerAssignmentPanel from "./VolunteerAssignmentPanel";
import { useMyRequestsQuery } from "../../features/donations/donationsApi";

import { useState } from "react";
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  Calendar,
  Search,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  User,
  Utensils,
  MessageSquare,
  AlertCircle,
} from "lucide-react";

import Loader from "../../Components/Common/Loader";

const LIMIT = 10;

const FILTERS = [
  { label: "Awaiting Pickup", value: "APPROVED" },
  { label: "Collected", value: "COMPLETED" },
  { label: "Not Collected", value: "NOT_COLLECTED" },
];

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "Not available";

  if (/^\d{2}:\d{2}(:\d{2})?$/.test(value)) {
    const [hours, minutes] = value.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const getImageUrl = (donation) => {
  const images =
    donation?.images ||
    donation?.donation_images ||
    [];

  if (!images.length) return null;

  const firstImage = images[0];

  if (typeof firstImage === "string") {
    return firstImage;
  }

  return (
    firstImage?.signedUrl ||
    firstImage?.signed_url ||
    firstImage?.image_url ||
    firstImage?.url ||
    null
  );
};

const getDonor = (request) => {
  return request?.donation?.donor || request?.donor || {};
};

const getStatusDetails = (status) => {
  const statuses = {
    APPROVED: {
      label: "Awaiting Pickup",
      className: "bg-blue-50 text-blue-700",
    },
    COMPLETED: {
      label: "Collected",
      className: "bg-green-50 text-green-700",
    },
    NOT_COLLECTED: {
      label: "Not Collected",
      className: "bg-red-50 text-red-700",
    },
  };

  return (
    statuses[status] || {
      label: status || "Unknown",
      className: "bg-gray-100 text-gray-600",
    }
  );
};

const Pickup = ({ allowAssignments = false }) => {
  const [activeFilter, setActiveFilter] = useState("APPROVED");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const query = useMyRequestsQuery({ page, limit: LIMIT, search: search.trim(), status: activeFilter });
  const approved = useMyRequestsQuery({ page: 1, limit: 1, status: "APPROVED" });
  const completed = useMyRequestsQuery({ page: 1, limit: 1, status: "COMPLETED" });
  const notCollected = useMyRequestsQuery({ page: 1, limit: 1, status: "NOT_COLLECTED" });
  const requests = query.currentData?.requests || [];
  const pagination = query.currentData?.pagination || { currentPage: page, totalRecords: 0, totalPages: 1 };
  const loading = query.isFetching;
  const statsLoading = approved.isFetching || completed.isFetching || notCollected.isFetching;
  const refreshing = loading || statsLoading;
  const error = query.error || approved.error || completed.error || notCollected.error;

  const stats = {
    approved: approved.currentData?.pagination?.totalRecords || 0,
    completed: completed.currentData?.pagination?.totalRecords || 0,
    notCollected: notCollected.currentData?.pagination?.totalRecords || 0,
  };
  stats.total = stats.approved + stats.completed + stats.notCollected;

  const handleRefresh = () => Promise.all([query.refetch(), approved.refetch(), completed.refetch(), notCollected.refetch()]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setPage(1);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const statsCards = [
    {
      label: "Total Requests",
      value: stats.total,
      icon: Package,
      iconClass: "bg-purple-50 text-purple-600",
    },
    {
      label: "Awaiting Pickup",
      value: stats.approved,
      icon: Clock,
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      label: "Collected",
      value: stats.completed,
      icon: CheckCircle2,
      iconClass: "bg-green-50 text-green-600",
    },
    {
      label: "Not Collected",
      value: stats.notCollected,
      icon: XCircle,
      iconClass: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Pickup Tracking
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track the status of your approved food pickup requests.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && <p role="alert" className="mb-4 text-red-700">{error.data?.message || "Unable to load pickups."}</p>}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.label}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {statsLoading ? "..." : card.value}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconClass}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Information */}
      <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4">
        <AlertCircle
          size={19}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <p className="text-sm leading-6 text-blue-800">
          Pickup status is updated by the donor after the pickup.
          You can track whether your request is awaiting collection,
          collected, or marked as not collected.
        </p>
      </div>

      {/* Filters and Search */}
      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => handleFilterChange(filter.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter.value
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search food or donor..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>
      </div>

      {/* Request List */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            {FILTERS.find(
              (filter) => filter.value === activeFilter
            )?.label}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {pagination.totalRecords} requests found
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader />
          </div>
        ) : requests.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Package size={42} className="mb-3 text-gray-300" />

            <h3 className="font-semibold text-gray-700">
              No pickup requests found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              There are no requests in this category right now.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Food Details</th>
                    <th className="px-5 py-4 font-semibold">Donor</th>
                    <th className="px-5 py-4 font-semibold">Quantity</th>
                    <th className="px-5 py-4 font-semibold">Pickup Date</th>
                    <th className="px-5 py-4 font-semibold">Location</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {requests.map((request) => {
                    const donation = request.donation || {};
                    const donor = getDonor(request);
                    const image = getImageUrl(donation);
                    const status = getStatusDetails(request.status);

                    return (
                      <tr
                        key={request.id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {image ? (
                              <img
                                src={image}
                                alt={donation.title || "Food"}
                                className="h-12 w-12 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-green-600">
                                <Utensils size={20} />
                              </div>
                            )}

                            <div>
                              <p className="font-medium text-gray-900">
                                {donation.title || "Food Donation"}
                              </p>

                              <p className="text-xs text-gray-500">
                                {donation.food_category || "Food"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {donor.business_name || donor.name || "Donor"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {request.quantity} {donation.unit || ""}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {formatDate(donation.pickup_start_time)}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {donation.city ||
                            donation.pickup_address ||
                            "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setSelectedRequest(request)}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-4 p-4 md:hidden">
              {requests.map((request) => {
                const donation = request.donation || {};
                const donor = getDonor(request);
                const image = getImageUrl(donation);
                const status = getStatusDetails(request.status);

                return (
                  <div
                    key={request.id}
                    className="rounded-xl border border-gray-100 p-4"
                  >
                    <div className="flex items-start gap-3">
                      {image ? (
                        <img
                          src={image}
                          alt={donation.title || "Food"}
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600">
                          <Utensils size={22} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-gray-900">
                          {donation.title || "Food Donation"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {donor.business_name || donor.name || "Donor"}
                        </p>

                        <span
                          className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-400">Quantity</p>
                        <p className="mt-1 font-medium text-gray-700">
                          {request.quantity} {donation.unit || ""}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">Pickup Date</p>
                        <p className="mt-1 font-medium text-gray-700">
                          {formatDate(donation.pickup_start_time)}
                        </p>
                      </div>

                      <div className="col-span-2">
                        <p className="text-xs text-gray-400">Location</p>
                        <p className="mt-1 font-medium text-gray-700">
                          {donation.city ||
                            donation.pickup_address ||
                            "—"}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedRequest(request)}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && requests.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-gray-500">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setPage((previous) => Math.max(1, previous - 1))
                }
                disabled={page <= 1}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() =>
                  setPage((previous) =>
                    Math.min(
                      pagination.totalPages,
                      previous + 1
                    )
                  )
                }
                disabled={page >= pagination.totalPages}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      <ModalPresence>{selectedRequest && (
        <div
          className="kb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="kb-modal-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {(() => {
              const donation = selectedRequest.donation || {};
              const donor = getDonor(selectedRequest);
              const image = getImageUrl(donation);
              const status = getStatusDetails(selectedRequest.status);

              return (
                <>
                  <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        Pickup Details
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        Request ID: {selectedRequest.id}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedRequest(null)}
                      className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                      <XCircle size={22} />
                    </button>
                  </div>

                  <div className="space-y-5 p-6">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {image && (
                        <img
                          src={image}
                          alt={donation.title || "Food"}
                          className="h-36 w-full rounded-xl object-cover sm:w-40"
                        />
                      )}

                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">
                          {donation.title || "Food Donation"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {donation.food_category || "Food"}
                        </p>

                        <span
                          className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                        >
                          {status.label}
                        </span>

                        <p className="mt-3 text-sm text-gray-600">
                          {donation.description ||
                            "No description available."}
                        </p>
                      </div>
                    </div>

                    {allowAssignments && (
                      <VolunteerAssignmentPanel key={selectedRequest.id} pickupId={selectedRequest.id} />
                    )}

                    <div className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <Package
                          className="mt-0.5 text-green-600"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-400">
                            Requested Quantity
                          </p>
                          <p className="mt-1 font-semibold text-gray-800">
                            {selectedRequest.quantity} {donation.unit || ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Calendar
                          className="mt-0.5 text-green-600"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-400">
                            Pickup Date
                          </p>
                          <p className="mt-1 font-semibold text-gray-800">
                            {formatDate(donation.pickup_start_time)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Clock
                          className="mt-0.5 text-green-600"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-400">
                            Pickup Time
                          </p>
                          <p className="mt-1 font-semibold text-gray-800">
                            {formatTime(donation.pickup_start_time)}
                            {" - "}
                            {formatTime(donation.pickup_end_time)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <MapPin
                          className="mt-0.5 text-green-600"
                          size={18}
                        />
                        <div>
                          <p className="text-xs text-gray-400">
                            Pickup Location
                          </p>
                          <p className="mt-1 font-semibold text-gray-800">
                            {donation.pickup_address ||
                              donation.city ||
                              "Not available"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-gray-100 p-4">
                      <h3 className="mb-3 font-semibold text-gray-900">
                        Donor Information
                      </h3>

                      <div className="space-y-3 text-sm">
                        <div className="flex items-center gap-3">
                          <User size={17} className="text-gray-400" />
                          <span className="text-gray-700">
                            {donor.business_name ||
                              donor.name ||
                              "Not available"}
                          </span>
                        </div>

                        {donor.email && (
                          <div className="flex items-center gap-3">
                            <Mail size={17} className="text-gray-400" />
                            <span className="text-gray-700">
                              {donor.email}
                            </span>
                          </div>
                        )}

                        {donor.phone && (
                          <div className="flex items-center gap-3">
                            <Phone size={17} className="text-gray-400" />
                            <span className="text-gray-700">
                              {donor.phone}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {selectedRequest.message && (
                      <div className="rounded-xl border border-gray-100 p-4">
                        <div className="mb-2 flex items-center gap-2">
                          <MessageSquare
                            size={17}
                            className="text-gray-400"
                          />
                          <h3 className="font-semibold text-gray-900">
                            Your Message
                          </h3>
                        </div>

                        <p className="text-sm leading-6 text-gray-600">
                          {selectedRequest.message}
                        </p>
                      </div>
                    )}

                    <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm leading-6 text-blue-800">
                      The donor confirms the final pickup outcome.
                      Contact the donor if you need to coordinate collection.
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-gray-100 px-6 py-4">
                    <button
                      onClick={() => setSelectedRequest(null)}
                      className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                    >
                      Close
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}</ModalPresence>
    </div>
  );
};

export default Pickup;
