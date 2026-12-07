import ModalPresence from "../../Components/Common/ModalPresence";
import Pagination from "../../Components/Common/Pagination";
import { useDonorRequestsQuery } from "../../features/donations/donationsApi";
import { useState } from "react";
import {
  Search,
  History,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Filter,
  Loader2,
  MapPin,
  Phone,
} from "lucide-react";
import toast from "react-hot-toast";

import Loader from "../../Components/Common/Loader";
import donationService from "../../services/donationService";
import ViewDonationModal from "../../Components/Donors/Donations/ViewDonationModal";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=85";

const statusStyles = {
  APPROVED: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-green-100 text-green-700",
  NOT_COLLECTED: "bg-red-100 text-red-700",
};

const statusLabels = {
  APPROVED: "Pending Pickup",
  COMPLETED: "Collected",
  NOT_COLLECTED: "Not Collected",
};

const filters = [
  { label: "Pending", value: "APPROVED" },
  { label: "Collected", value: "COMPLETED" },
  { label: "Not Collected", value: "NOT_COLLECTED" },
];

const formatDateTime = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

function DonationHistory() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("APPROVED");

  const [updatingId, setUpdatingId] = useState(null);
  const [viewDonation, setViewDonation] = useState(null);

  const [page, setPage] = useState(1);
  const query = useDonorRequestsQuery({ page, limit: 10, search: search.trim(), status: activeFilter });
  const approved = useDonorRequestsQuery({ page: 1, limit: 1, status: "APPROVED" });
  const completed = useDonorRequestsQuery({ page: 1, limit: 1, status: "COMPLETED" });
  const notCollected = useDonorRequestsQuery({ page: 1, limit: 1, status: "NOT_COLLECTED" });
  const filteredHistory = query.currentData?.requests || [];
  const loading = query.isFetching;
  const hasLoaded = Boolean(query.data);
  const error = query.error || approved.error || completed.error || notCollected.error;

  // Update pickup request as collected
  const handleMarkCollected = async (requestId) => {
    try {
      setUpdatingId(requestId);

      await donationService.completePickupRequest(requestId);

      toast.success("Pickup marked as collected.");
    } catch (error) {
      console.error("Complete pickup error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to update pickup status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Update pickup request as not collected
  const handleMarkNotCollected = async (requestId) => {
    const reason =
      "Food was not collected during the agreed pickup time.";

    try {
      setUpdatingId(requestId);

      await donationService.reportPickupNotCollected(
        requestId,
        reason
      );

      toast.success("Pickup marked as not collected.");
    } catch (error) {
      console.error("Not collected error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to update pickup status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Summary cards
  const summary = [
    {
      title: "Pending Pickup",
      value: approved.currentData?.pagination?.totalRecords ?? 0,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Collected",
      value: completed.currentData?.pagination?.totalRecords ?? 0,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Not Collected",
      value: notCollected.currentData?.pagination?.totalRecords ?? 0,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  // Open donation details
  const handleViewDonation = (request) => {
    setViewDonation({
      ...request.donation,
      pickupRequest: request,
    });
  };

  const closeViewDonation = () => {
    setViewDonation(null);
  };

  if (loading && !hasLoaded) return <Loader text="Loading pickup records..." />;

  return (
    <div className="w-full min-w-0">
      {error && <p role="alert" className="mb-4 text-red-700">{error.data?.message || "Unable to load pickups."}</p>}
      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900">
          Pickup
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Track food pickups and update their collection status.
        </p>
      </div>

      {/* Summary Cards */}
      <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <div className={`rounded-lg p-2.5 ${item.bg}`}>
                  <Icon size={21} className={item.color} />
                </div>
              </div>

              <h2 className="mt-3 text-3xl font-bold text-gray-900">
                {item.value}
              </h2>
            </div>
          );
        })}
      </section>

      {/* Pickup Requests */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Table Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Pickup Records
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage approved food pickup requests.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search food, NGO or ID..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 px-5 py-4 sm:px-6">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => { setActiveFilter(filter.value); setPage(1); }}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeFilter === filter.value
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {loading && hasLoaded ? <Loader text="Loading pickup records..." /> : (
        <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1100px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-6 py-4">Food Details</th>
                    <th className="px-6 py-4">NGO Details</th>
                    <th className="px-6 py-4">Request ID</th>
                    <th className="px-6 py-4">Quantity</th>
                    <th className="px-6 py-4">Pickup Time</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredHistory.map((request) => {
                    const donation = request.donation || {};
                    const requester = request.requester || {};

                    const image =
                      donation.images?.find((item) => item.url)?.url ||
                      FALLBACK_IMAGE;

                    const isPending = request.status === "APPROVED";
                    const isUpdating = updatingId === request.id;

                    return (
                      <tr
                        key={request.id}
                        className="transition hover:bg-gray-50"
                      >
                        {/* Food Details */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={image}
                              alt={donation.title || "Food"}
                              className="h-12 w-14 rounded-lg object-cover"
                            />

                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                {donation.title || "Food donation"}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                {donation.food_category || "Food"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* NGO Details */}
                        <td className="px-6 py-4">
                          <p className="text-sm font-semibold text-gray-800">
                            {requester.name || "NGO"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {requester.email || "No email"}
                          </p>
                        </td>

                        {/* Request ID */}
                        <td className="px-6 py-4 text-sm font-medium text-gray-600">
                          {request.id?.slice(0, 8)}
                        </td>

                        {/* Quantity */}
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {request.quantity} {donation.unit || ""}
                        </td>

                        {/* Pickup Time */}
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDateTime(donation.pickup_start_time)}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                              statusStyles[request.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {statusLabels[request.status] ||
                              request.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4">
                          {isPending ? (
                            <div className="flex flex-col gap-2">
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  handleMarkCollected(request.id)
                                }
                                className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isUpdating ? (
                                  <Loader2
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <CheckCircle size={14} />
                                )}
                                Collected
                              </button>

                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  handleMarkNotCollected(request.id)
                                }
                                className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <XCircle size={14} />
                                Not Collected
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              title="View donation details"
                              onClick={() =>
                                handleViewDonation(request)
                              }
                              className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                            >
                              <Eye size={18} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredHistory.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-6 py-14 text-center">
                        <Filter
                          size={32}
                          className="mx-auto mb-3 text-gray-300"
                        />

                        <p className="font-semibold text-gray-700">
                          No pickup records found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          There are no records in this category.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-3 md:hidden">
              {filteredHistory.map((request) => {
                const donation = request.donation || {};
                const requester = request.requester || {};

                const image =
                  donation.images?.find((item) => item.url)?.url ||
                  FALLBACK_IMAGE;

                const isPending = request.status === "APPROVED";
                const isUpdating = updatingId === request.id;

                return (
                  <article
                    key={request.id}
                    className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={image}
                        alt={donation.title || "Food"}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="break-words font-semibold text-gray-900">
                              {donation.title || "Food donation"}
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                              {donation.food_category || "Food"} ·{" "}
                              {request.id?.slice(0, 8)}
                            </p>
                          </div>

                          <span
                            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                              statusStyles[request.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {statusLabels[request.status] ||
                              request.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">
                          Requested by
                        </p>

                        <p className="mt-0.5 font-medium text-gray-800">
                          {requester.name || "NGO"}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500">
                            Quantity
                          </p>

                          <p className="mt-0.5 text-gray-800">
                            {request.quantity} {donation.unit || ""}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">
                            Pickup Time
                          </p>

                          <p className="mt-0.5 text-gray-800">
                            {formatDateTime(
                              donation.pickup_start_time
                            )}
                          </p>
                        </div>
                      </div>

                      {donation.pickup_address && (
                        <div>
                          <p className="flex items-center gap-1 text-xs text-gray-500">
                            <MapPin size={13} />
                            Pickup Location
                          </p>

                          <p className="mt-0.5 text-gray-800">
                            {donation.pickup_address}
                          </p>
                        </div>
                      )}

                      {requester.phone && (
                        <div>
                          <p className="flex items-center gap-1 text-xs text-gray-500">
                            <Phone size={13} />
                            Contact
                          </p>

                          <p className="mt-0.5 text-gray-800">
                            {requester.phone}
                          </p>
                        </div>
                      )}
                    </div>

                    {isPending ? (
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleMarkCollected(request.id)
                          }
                          className="flex items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating ? (
                            <Loader2
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle size={14} />
                          )}
                          Collected
                        </button>

                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleMarkNotCollected(request.id)
                          }
                          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <XCircle size={14} />
                          Not Collected
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleViewDonation(request)}
                        className="mt-3 flex w-full items-center justify-center gap-2 border-t border-gray-100 pt-3 text-sm font-semibold text-blue-600"
                      >
                        <Eye size={17} />
                        View details
                      </button>
                    )}
                  </article>
                );
              })}

              {filteredHistory.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-500">
                  No pickup records found.
                </p>
              )}
            </div>
          </>
        )}

        {/* Footer */}
        <div className="border-t border-gray-100 px-4 py-4 sm:px-6">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {filteredHistory.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {query.currentData?.pagination?.totalRecords ?? 0}
            </span>{" "}
            records
          </p>
        </div>
      </section>

      {/* Impact Message */}
      <div className="mt-6 flex flex-col items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-5 sm:flex-row sm:items-center">
        <div className="rounded-full bg-white p-3 text-green-700">
          <History size={22} />
        </div>

        <div>
          <h3 className="font-semibold text-green-900">
            Every pickup makes a difference!
          </h3>

          <p className="mt-1 text-sm text-green-700">
            Thank you for helping reduce food waste and feed communities.
          </p>
        </div>
      </div>

      {/* Existing View Donation Modal */}
      <Pagination page={page} totalPages={query.currentData?.pagination?.totalPages} onPage={setPage} loading={loading} />

      <ModalPresence>{viewDonation && (
        <ViewDonationModal
          donation={viewDonation}
          onClose={closeViewDonation}
        />
      )}</ModalPresence>
    </div>
  );
}

export default DonationHistory;