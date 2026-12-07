import ModalPresence from "../../Components/Common/ModalPresence";
import { useReceivedDonationsQuery, usePickupDistributionHistoryQuery } from "../../features/donations/donationsApi";

import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  Package,
  CheckCircle2,
  Truck,
  Utensils,
  X,
  HandHeart,
  TrendingUp,
  History,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Loader2,
} from "lucide-react";

import toast from "react-hot-toast";
import donationService from "../../services/donationService";

const statusConfig = {
  NOT_DISTRIBUTED: {
    label: "Not Distributed",
    className: "bg-amber-50 text-amber-700",
  },
  PARTIALLY_DISTRIBUTED: {
    label: "Partially Distributed",
    className: "bg-blue-50 text-blue-700",
  },
  DISTRIBUTED: {
    label: "Distributed",
    className: "bg-green-50 text-green-700",
  },
};

const filters = [
  { label: "All", value: "All" },
  { label: "Not Distributed", value: "NOT_DISTRIBUTED" },
  { label: "Partially Distributed", value: "PARTIALLY_DISTRIBUTED" },
  { label: "Distributed", value: "DISTRIBUTED" },
];

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ReceivedDonations() {
  // Search, filters and sorting
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Loading and errors
  const [saving, setSaving] = useState(false);

  // Distribution modal
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [distributedQuantity, setDistributedQuantity] = useState("");
  const [peopleServed, setPeopleServed] = useState("");
  const [distributionNotes, setDistributionNotes] = useState("");

  // History modal
  const [historyDonation, setHistoryDonation] = useState(null);

  // Debounce search
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  const query = useReceivedDonationsQuery({
    page,
    limit,
    sort: sortBy,
    search: debouncedSearch || undefined,
    status: activeFilter === "All" ? undefined : activeFilter,
  });
  const donations = query.currentData?.donations || [];
  const pagination = query.currentData?.pagination || { currentPage: page, limit, totalRecords: 0, totalPages: 0 };
  const summary = query.currentData?.summary || {
    totalDonations: 0,
    totalServings: 0,
    totalDistributed: 0,
    remainingServings: 0,
    completedDonations: 0,
  };
  const loading = query.isFetching;
  const error = query.error && (query.error.data?.message || "Unable to load received donations.");
  const fetchReceivedDonations = query.refetch;

  const historyQuery = usePickupDistributionHistoryQuery(historyDonation?.pickupRequestId, { skip: !historyDonation });
  const history = historyQuery.currentData?.history || [];
  const historySummary = historyQuery.currentData;
  const historyLoading = historyQuery.isFetching;
  const historyError = historyQuery.error && (historyQuery.error.data?.message || "Unable to load distribution history.");

  // Open distribution modal
  const openDistributionModal = (donation) => {
    setSelectedDonation(donation);
    setDistributedQuantity("");
    setPeopleServed("");
    setDistributionNotes("");
  };

  // Close distribution modal
  const closeDistributionModal = () => {
    if (saving) return;

    setSelectedDonation(null);
    setDistributedQuantity("");
    setPeopleServed("");
    setDistributionNotes("");
  };

  // Update distribution
  const updateDistribution = async (e) => {
    e.preventDefault();

    if (!selectedDonation || saving) return;

    const quantity = Number(distributedQuantity);

    const remaining =
      Number(selectedDonation.servings) -
      Number(selectedDonation.distributed);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > remaining
    ) {
      toast.error("Enter a valid distribution quantity.");
      return;
    }

    const parsedPeopleServed =
      peopleServed.trim() === "" ? null : Number(peopleServed);

    if (
      parsedPeopleServed !== null &&
      (!Number.isInteger(parsedPeopleServed) ||
        parsedPeopleServed < 0)
    ) {
      toast.error("People served must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);

      await donationService.recordDistribution(
        selectedDonation.pickupRequestId,
        {
          quantity,
          peopleServed: parsedPeopleServed,
          notes: distributionNotes.trim() || null,
        }
      );

      setSelectedDonation(null);
      setDistributedQuantity("");
      setPeopleServed("");
      setDistributionNotes("");

      toast.success("Distribution recorded.");
    } catch (err) {
      console.error("Distribution update error:", err);

      toast.error(
        err.response?.data?.message ||
          "Unable to record distribution."
      );
    } finally {
      setSaving(false);
    }
  };

  const openDistributionHistory = setHistoryDonation;

  const totalPages = pagination.totalPages || 0;

  const overallProgress = summary.totalServings
    ? Math.round(
        (summary.totalDistributed / summary.totalServings) * 100
      )
    : 0;

  return (
    <div className="mx-auto max-w-[1500px]">
      {/* Page Heading */}
      <section className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px]">
          Received Donations
        </h1>

        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          Manage collected food donations and track distribution progress.
        </p>
      </section>

      {/* Statistics */}
      <section className="mb-7 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Donations"
          value={summary.totalDonations}
          icon={Package}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Total Servings"
          value={summary.totalServings}
          icon={Utensils}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Servings Distributed"
          value={summary.totalDistributed}
          icon={HandHeart}
          color="bg-purple-50 text-purple-600"
        />

        <StatCard
          title="Completed Donations"
          value={summary.completedDonations}
          icon={CheckCircle2}
          color="bg-amber-50 text-amber-600"
        />
      </section>

      {/* Overall Distribution Progress */}
      <section className="mb-7 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-gray-900">
              Overall Distribution Progress
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Servings distributed from all your collected donations
            </p>
          </div>

          <span className="text-lg font-bold text-green-700">
            {overallProgress}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-green-600 transition-all"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-gray-500">
          <span>{summary.totalDistributed} distributed</span>
          <span>{summary.remainingServings} remaining</span>
        </div>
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
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food, donor or location..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown
            size={17}
            className="shrink-0 text-gray-500"
          />

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-700 outline-none focus:border-green-500 sm:w-auto"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="most_remaining">Most Remaining</option>
            <option value="least_remaining">Least Remaining</option>
          </select>
        </div>
      </section>

      {/* Status Filters */}
      <section className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              setActiveFilter(filter.value);
              setPage(1);
            }}
            className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              activeFilter === filter.value
                ? "bg-green-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </section>

      {/* Results Information */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-500">
          {loading
            ? "Loading donations..."
            : `Showing ${donations.length} of ${pagination.totalRecords} donations`}
        </p>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>Rows per page</span>

          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 outline-none"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}

          <button
            type="button"
            onClick={fetchReceivedDonations}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Donations List */}
      <section className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-gray-200 bg-white py-16">
            <Loader2
              size={25}
              className="animate-spin text-green-600"
            />

            <span className="ml-3 text-sm text-gray-500">
              Loading received donations...
            </span>
          </div>
        ) : !error && donations.length > 0 ? (
          donations.map((donation) => {
            const config =
              statusConfig[donation.status] ||
              statusConfig.NOT_DISTRIBUTED;

            const remaining = Number(
              donation.remaining ??
                donation.servings - donation.distributed
            );

            const progress = donation.servings
              ? (donation.distributed / donation.servings) * 100
              : 0;

            return (
              <article
                key={donation.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-gray-900">
                        {donation.food}
                      </h2>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
                      >
                        {config.label}
                      </span>
                    </div>

                    <p className="mb-4 text-sm text-gray-500">
                      Donated by:{" "}
                      <span className="font-semibold text-gray-700">
                        {donation.donor}
                      </span>
                    </p>

                    <div className="grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2 xl:grid-cols-3">
                      <InfoItem
                        icon={Users}
                        label={`${donation.servings} servings received`}
                      />

                      <InfoItem
                        icon={CalendarDays}
                        label={formatDate(donation.collectionDate)}
                      />

                      <InfoItem
                        icon={Clock3}
                        label={formatTime(donation.collectionDate)}
                      />

                      <InfoItem
                        icon={MapPin}
                        label={donation.location}
                      />

                      <InfoItem
                        icon={Truck}
                        label={`${remaining} servings remaining`}
                      />
                    </div>

                    {/* Distribution Progress */}
                    <div className="mt-5 max-w-xl">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-medium text-gray-600">
                          Distribution Progress
                        </span>

                        <span className="font-semibold text-green-700">
                          {Math.round(progress)}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-green-600 transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-gray-400">
                        {donation.distributed} of {donation.servings} servings
                        distributed
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-col gap-2 lg:w-48">
                    {remaining > 0 ? (
                      <button
                        type="button"
                        onClick={() => openDistributionModal(donation)}
                        className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                      >
                        <TrendingUp size={17} />
                        Update Distribution
                      </button>
                    ) : (
                      <span className="flex items-center justify-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                        <CheckCircle2 size={17} />
                        Fully Distributed
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => openDistributionHistory(donation)}
                      className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                      <History size={17} />
                      View History
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          !error && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
              <Package
                size={40}
                className="mx-auto text-gray-300"
              />

              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                No received donations found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filters.
              </p>

              {(search || activeFilter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("All");
                    setPage(1);
                  }}
                  className="mt-4 text-sm font-semibold text-green-700 hover:underline"
                >
                  Clear search and filters
                </button>
              )}
            </div>
          )
        )}
      </section>

      {/* Pagination */}
      {!loading && !error && pagination.totalRecords > 0 && (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">
            Page {pagination.currentPage} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() =>
                setPage((prev) => Math.min(totalPages, prev + 1))
              }
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </section>
      )}

      {/* Update Distribution Modal */}
      <ModalPresence>{selectedDonation && (
        <div
          className="kb-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={closeDistributionModal}
        >
          <div
            className="kb-modal-panel w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Update Distribution
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Record distributed food servings
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={closeDistributionModal}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-green-50 p-4">
              <h3 className="font-semibold text-gray-900">
                {selectedDonation.food}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Donor: {selectedDonation.donor}
              </p>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-gray-500">
                  Remaining servings
                </span>

                <span className="font-bold text-green-700">
                  {selectedDonation.servings -
                    selectedDonation.distributed}
                </span>
              </div>
            </div>

            <form onSubmit={updateDistribution}>
              {/* Servings Distributed */}
              <label
                htmlFor="distributedQuantity"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Number of servings distributed
              </label>

              <input
                id="distributedQuantity"
                type="number"
                min="1"
                step="1"
                max={
                  selectedDonation.servings -
                  selectedDonation.distributed
                }
                required
                value={distributedQuantity}
                onChange={(e) =>
                  setDistributedQuantity(e.target.value)
                }
                placeholder="Enter number of servings"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />

              {/* People Served */}
              <label
                htmlFor="peopleServed"
                className="mb-2 mt-4 block text-sm font-semibold text-gray-700"
              >
                Number of people served
              </label>

              <input
                id="peopleServed"
                type="number"
                min="0"
                step="1"
                value={peopleServed}
                onChange={(e) =>
                  setPeopleServed(e.target.value)
                }
                placeholder="Enter number of people served"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />

              <p className="mt-1 text-xs text-gray-400">
                Optional. Enter the actual number of people who received food.
              </p>

              {/* Notes */}
              <label
                htmlFor="distributionNotes"
                className="mb-2 mt-4 block text-sm font-semibold text-gray-700"
              >
                Notes (optional)
              </label>

              <textarea
                id="distributionNotes"
                rows={3}
                maxLength={500}
                value={distributionNotes}
                onChange={(e) =>
                  setDistributionNotes(e.target.value)
                }
                placeholder="Add distribution details..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeDistributionModal}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    !distributedQuantity ||
                    !Number.isInteger(Number(distributedQuantity)) ||
                    Number(distributedQuantity) < 1 ||
                    Number(distributedQuantity) >
                      selectedDonation.servings -
                        selectedDonation.distributed ||
                    (peopleServed.trim() !== "" &&
                      (!Number.isInteger(Number(peopleServed)) ||
                        Number(peopleServed) < 0))
                  }
                  className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Distribution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}</ModalPresence>

      {/* Distribution History Modal */}
      <ModalPresence>{historyDonation && (
        <div
          className="kb-modal-backdrop fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setHistoryDonation(null)}
        >
          <div
            className="kb-modal-panel max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Distribution History
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {historyDonation.food}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setHistoryDonation(null)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {historyLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2
                  size={24}
                  className="animate-spin text-green-600"
                />

                <span className="ml-3 text-sm text-gray-500">
                  Loading history...
                </span>
              </div>
            ) : historyError ? (
              <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {historyError}
              </div>
            ) : (
              <>
                {historySummary && (
                  <div className="mb-5 grid grid-cols-3 gap-2 rounded-xl bg-green-50 p-4 text-center">
                    <div>
                      <p className="text-xs text-gray-500">Received</p>
                      <p className="mt-1 font-bold text-gray-900">
                        {historySummary.totalQuantity}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Distributed</p>
                      <p className="mt-1 font-bold text-green-700">
                        {historySummary.distributedQuantity}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Remaining</p>
                      <p className="mt-1 font-bold text-gray-900">
                        {historySummary.remainingQuantity}
                      </p>
                    </div>
                  </div>
                )}

                {history.length > 0 ? (
                  <div className="space-y-3">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-gray-200 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-bold text-gray-900">
                            {item.quantity} servings
                          </span>

                          <span className="text-xs text-gray-500">
                            {formatDate(item.created_at)} ·{" "}
                            {formatTime(item.created_at)}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-gray-600">
                          Recorded by: {item.recordedByName || "User"}
                        </p>

                        {item.people_served != null && (
                          <p className="mt-2 text-sm text-gray-600">
                            People served: {item.people_served}
                          </p>
                        )}

                        {item.notes && (
                          <p className="mt-2 text-sm text-gray-500">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center">
                    <History
                      size={36}
                      className="mx-auto text-gray-300"
                    />

                    <p className="mt-3 text-sm text-gray-500">
                      No distribution records yet.
                    </p>
                  </div>
                )}
              </>
            )}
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
