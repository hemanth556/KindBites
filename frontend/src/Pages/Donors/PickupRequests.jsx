import Pagination from "../../Components/Common/Pagination";
import { useDonorRequestsQuery } from "../../features/donations/donationsApi";

import { useState } from "react";
import {
  Search,
  Clock,
  CheckCircle,
  HandHeart,
  CalendarDays,
  MapPin,
  Phone,
  Filter,
  Utensils,
  Package,
  Loader2,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import Loader from "../../Components/Common/Loader";
import donationService from "../../services/donationService";
import toast from "react-hot-toast";

const filters = ["Pending", "Approved", "Rejected", "All"];

const statusConfig = {
  PENDING: {
    label: "Pending",
    className: "bg-orange-100 text-orange-700",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-green-100 text-green-700",
  },
  COMPLETED: {
    label: "Picked Up",
    className: "bg-blue-100 text-blue-700",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-100 text-red-700",
  },
  NOT_COLLECTED: {
    label: "Not Collected",
    className: "bg-amber-100 text-amber-700",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-gray-100 text-gray-600",
  },
};

const filterStatus = {
  Pending: "PENDING",
  Approved: "APPROVED",
  "Picked Up": "COMPLETED",
  Rejected: "REJECTED",
  "Not Collected": "NOT_COLLECTED",
  Cancelled: "CANCELLED",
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

const formatPickupSchedule = (donation) => {
  if (!donation?.pickup_start_time) return "Not specified";

  const start = new Date(donation.pickup_start_time);
  const end = donation.pickup_end_time
    ? new Date(donation.pickup_end_time)
    : null;

  if (Number.isNaN(start.getTime())) {
    return donation.pickup_start_time;
  }

  const date = start.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const startTime = start.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const endTime =
    end && !Number.isNaN(end.getTime())
      ? end.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : null;

  return `${date}, ${startTime}${endTime ? ` - ${endTime}` : ""}`;
};

function PickupRequests() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("Pending");

  const [processingId, setProcessingId] = useState(null);


  const [page, setPage] = useState(1);
  const query = useDonorRequestsQuery({ page, limit: 10, search: search.trim(), status: filterStatus[activeFilter] });
  const all = useDonorRequestsQuery({ page: 1, limit: 1 });
  const pending = useDonorRequestsQuery({ page: 1, limit: 1, status: "PENDING" });
  const approved = useDonorRequestsQuery({ page: 1, limit: 1, status: "APPROVED" });
  const completed = useDonorRequestsQuery({ page: 1, limit: 1, status: "COMPLETED" });
  const filteredRequests = query.currentData?.requests || [];
  const loading = query.isFetching;
  const hasLoaded = Boolean(query.data);
  const refreshing = loading || all.isFetching || pending.isFetching || approved.isFetching || completed.isFetching;
  const error = query.error || all.error || pending.error || approved.error || completed.error;

  const handleRefresh = () => Promise.all([query.refetch(), all.refetch(), pending.refetch(), approved.refetch(), completed.refetch()]);

  // Approve or reject pending requests
  const handleRequestAction = async (id, status) => {
    try {
      setProcessingId(id);

      const response =
        await donationService.updatePickupRequestStatus(id, status);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to update request");
      }

      toast.success(
        status === "APPROVED"
          ? "Pickup request approved successfully"
          : "Pickup request rejected successfully"
      );
    } catch (error) {
      console.error("Update pickup request:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to update request"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Summary cards
  const summary = [
    {
      title: "Total Requests",
      value: all.currentData?.pagination?.totalRecords ?? 0,
      icon: HandHeart,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending",
      value: pending.currentData?.pagination?.totalRecords ?? 0,
      icon: Clock,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Approved",
      value: approved.currentData?.pagination?.totalRecords ?? 0,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Picked Up",
      value: completed.currentData?.pagination?.totalRecords ?? 0,
      icon: Package,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  if (loading && !hasLoaded) return <Loader text="Loading pickup requests..." />;

  return (
    <div className="w-full min-w-0">

      {error && <p role="alert" className="mb-4 text-red-700">{error.data?.message || "Unable to load pickup requests."}</p>}
      {/* Page Heading */}
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Pickup Requests
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage food pickup requests received from NGOs and volunteers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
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

      {/* Requests Container */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        {/* Header and Search */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Pickup Requests
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review requests and manage food collection.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search NGO or food..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 px-5 py-4 sm:px-6">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => { setActiveFilter(filter); setPage(1); }}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeFilter === filter
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Requests List */}
        {loading && hasLoaded && <Loader text="Loading pickup requests..." />}
        <div className={loading && hasLoaded ? "hidden" : "divide-y divide-gray-100"}>

          <>
              {filteredRequests.map((request) => {
                const donation = request.donation || {};
                const requester = request.requester || {};

                const status = statusConfig[request.status] || {
                  label: request.status,
                  className: "bg-gray-100 text-gray-600",
                };

                const isProcessing = processingId === request.id;

                return (
                  <article
                    key={request.id}
                    className="p-5 transition hover:bg-gray-50 sm:p-6"
                  >
                    {/* Requester Details and Status */}
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">

                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                          <HandHeart size={23} />
                        </div>

                        <div>
                          <h3 className="font-bold text-gray-900">
                            {requester.name || "Unknown requester"}
                          </h3>

                          <p className="mt-1 text-xs text-gray-400">
                            Request ID: {request.id}
                          </p>

                          <p className="mt-1 text-xs font-medium text-gray-500">
                            {requester.role || "Requester"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    {/* Request Information */}
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                      <div className="flex items-start gap-3">
                        <Utensils
                          size={18}
                          className="mt-0.5 text-green-600"
                        />

                        <div>
                          <p className="text-xs text-gray-400">
                            Food Requested
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-800">
                            {donation.title || "Food donation"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {request.quantity} {donation.unit || "units"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CalendarDays
                          size={18}
                          className="mt-0.5 text-blue-600"
                        />

                        <div>
                          <p className="text-xs text-gray-400">
                            Pickup Schedule
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-800">
                            {formatPickupSchedule(donation)}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            Requested on {formatDate(request.created_at)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <MapPin
                          size={18}
                          className="mt-0.5 text-orange-500"
                        />

                        <div>
                          <p className="text-xs text-gray-400">
                            Pickup Location
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-800">
                            {donation.pickup_address || "Not specified"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {donation.city || ""}
                          </p>
                        </div>
                      </div>

                    </div>

                    {/* Request Message */}
                    <div className="mt-5 rounded-lg bg-gray-50 p-4">
                      <p className="text-xs font-semibold text-gray-500">
                        Message from {requester.role || "Requester"}
                      </p>

                      <p className="mt-2 text-sm leading-relaxed text-gray-700">
                        {request.message || "No message provided."}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Phone size={15} />
                        {requester.phone || "Phone not available"}
                      </div>

                      {request.status === "PENDING" && (
                        <div className="flex w-full gap-2 sm:w-auto sm:gap-3">

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              handleRequestAction(request.id, "REJECTED")
                            }
                            className="flex-1 rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:flex-none"
                          >
                            Reject
                          </button>

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              handleRequestAction(request.id, "APPROVED")
                            }
                            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50 sm:flex-none"
                          >
                            {isProcessing ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : null}
                            Accept Request
                          </button>

                        </div>
                      )}

                      {/* {request.status === "APPROVED" && (
                        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              openFinalAction(request, "NOT_COLLECTED")
                            }
                            className="rounded-lg border border-orange-200 px-4 py-2.5 text-sm font-semibold text-orange-700 transition hover:bg-orange-50 disabled:opacity-50"
                          >
                            Report Not Collected
                          </button>

                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              openFinalAction(request, "COMPLETED")
                            }
                            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                          >
                            <CheckCircle size={16} />
                            Mark as Picked Up
                          </button>

                        </div>
                      )} */}

                      {request.status === "COMPLETED" && (
                        <p className="flex items-center gap-2 text-sm font-semibold text-green-700">
                          <CheckCircle size={17} />
                          Food successfully picked up
                        </p>
                      )}

                      {request.status === "NOT_COLLECTED" && (
                        <p className="flex items-center gap-2 text-sm font-semibold text-orange-700">
                          <AlertTriangle size={17} />
                          Food was not collected
                        </p>
                      )}

                      {request.status === "REJECTED" && (
                        <p className="text-sm font-medium text-red-600">
                          Request rejected
                        </p>
                      )}

                      {request.status === "CANCELLED" && (
                        <p className="text-sm font-medium text-gray-500">
                          Request cancelled
                        </p>
                      )}

                    </div>
                  </article>
                );
              })}

              {/* Empty State */}
              {filteredRequests.length === 0 && (
                <div className="px-6 py-14 text-center">
                  <Filter
                    size={32}
                    className="mx-auto mb-3 text-gray-300"
                  />

                  <h3 className="font-semibold text-gray-700">
                    No requests found
                  </h3>

                  <p className="mt-1 text-sm text-gray-400">
                    Try changing your search or status filter.
                  </p>
                </div>
              )}
            </>

        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {filteredRequests.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {query.currentData?.pagination?.totalRecords ?? 0}
            </span>{" "}
            requests
          </p>
        </div>

      </section>

      <Pagination page={page} totalPages={query.currentData?.pagination?.totalPages} onPage={setPage} loading={loading} />

    </div>
  );
}

export default PickupRequests;
