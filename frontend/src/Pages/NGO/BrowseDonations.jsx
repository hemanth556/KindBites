import ModalPresence from "../../Components/Common/ModalPresence";
import { useBrowseDonationsQuery } from "../../features/donations/donationsApi";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Clock3,
  Users,
  Utensils,
  CalendarDays,
  CheckCircle2,
  Package,
  X,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Loader from "../../Components/Common/Loader";
import donationService from "../../services/donationService";
import ViewDonationModal from "../../Components/Donors/Donations/ViewDonationModal";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&q=85";

const PAGE_LIMIT = 9;

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export default function BrowseDonations() {
  // Donations

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [foodType, setFoodType] = useState("All Food Types");
  const [location, setLocation] = useState("All Locations");

  // Pagination
  const [page, setPage] = useState(1);

  // View donation modal
  const [viewDonation, setViewDonation] = useState(null);

  // Pickup request modal
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [servings, setServings] = useState("");
  const [message, setMessage] = useState("");

  // Request submission
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [requestError, setRequestError] = useState("");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const query = useBrowseDonationsQuery({
    page,
    limit: PAGE_LIMIT,
    search: debouncedSearch || undefined,
    food_category: foodType === "All Food Types" ? undefined : foodType,
    city: location === "All Locations" ? undefined : location,
  });
  const donations = useMemo(() => {
    return (query.currentData?.donations || []).map((donation) => ({
      ...donation,
      id: donation.id,
      name: donation.title,

      donor:
        donation.donor?.business_name ||
        donation.donor?.name ||
        "Unknown Donor",

      servings: donation.available_quantity,
      unit: donation.unit,

      pickupDate: formatDate(donation.pickup_start_time),
      pickupTime: formatTime(donation.pickup_end_time),

      location: donation.city,
      type: donation.food_category,

      image:
        donation.images?.find((image) => image.url)?.url || "",

      images: donation.images || [],
    }));
  }, [query.currentData]);
  const pagination = query.currentData?.pagination || { currentPage: page, limit: PAGE_LIMIT, totalRecords: 0, totalPages: 0 };
  const loading = query.isFetching;
  const hasLoaded = Boolean(query.data);
  const error = query.error && (query.error.data?.message || "Unable to load donations. Please try again.");

  // Food categories from fetched donations
  const foodTypes = useMemo(() => {
    const types = donations.map((donation) => donation.type).filter(Boolean);

    if (foodType !== "All Food Types") {
      types.push(foodType);
    }

    return [...new Set(types)];
  }, [donations, foodType]);

  // Locations from fetched donations
  const locations = useMemo(() => {
    const cities = donations
      .map((donation) => donation.location)
      .filter(Boolean);

    if (location !== "All Locations") {
      cities.push(location);
    }

    return [...new Set(cities)];
  }, [donations, location]);

  // Filter changes reset pagination
  const handleFoodTypeChange = (value) => {
    setFoodType(value);
    setPage(1);
  };

  const handleLocationChange = (value) => {
    setLocation(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setFoodType("All Food Types");
    setLocation("All Locations");
    setPage(1);
  };

  // View donation modal
  const handleViewDonation = (donation) => {
    setViewDonation(donation);
  };

  const closeViewDonation = () => {
    setViewDonation(null);
  };

  // Request pickup modal
  const openRequestModal = (donation) => {
    setSelectedDonation(donation);
    setServings("");
    setMessage("");
    setRequestError("");
  };

  const closeRequestModal = () => {
    if (submittingRequest) return;

    setSelectedDonation(null);
    setServings("");
    setMessage("");
    setRequestError("");
  };

  // Submit pickup request
  const handleSubmitRequest = async (e) => {
    e.preventDefault();

    if (!selectedDonation || submittingRequest) return;

    const quantity = Number(servings);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > selectedDonation.servings
    ) {
      setRequestError(
        "Please enter a valid quantity within the available amount."
      );
      return;
    }

    try {
      setSubmittingRequest(true);
      setRequestError("");

      const response = await donationService.createPickupRequest({
        donation_id: selectedDonation.id,
        quantity,
        message: message.trim() || undefined,
      });

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to submit pickup request."
        );
      }


      setSelectedDonation(null);
      setServings("");
      setMessage("");
      setRequestError("");

    } catch (err) {
      console.error("Pickup request error:", err);

      setRequestError(
        err.response?.data?.message ||
          err.message ||
          "Unable to submit pickup request. Please try again."
      );
    } finally {
      setSubmittingRequest(false);
    }
  };

  if (loading && !hasLoaded) return <Loader text="Loading donations..." />;

  return (
    <div className="mx-auto max-w-[1500px]">
      {/* Page Heading */}
      <section className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px]">
          Browse Donations
        </h1>

        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          Find available food donations near you
        </p>
      </section>

      {/* Search and Filters */}
      <section className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by food, donor, location..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />
        </div>

        {/* Food Category */}
        <select
          value={foodType}
          onChange={(e) => handleFoodTypeChange(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        >
          <option value="All Food Types">All Food Types</option>

          {foodTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        {/* Location */}
        <select
          value={location}
          onChange={(e) => handleLocationChange(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        >
          <option value="All Locations">All Locations</option>

          {locations.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </section>

      {/* Results Heading */}
      <section className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-gray-800">
            Available Donations
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {pagination.totalRecords} donations found
          </p>
        </div>

        <span className="flex items-center gap-2 text-sm text-green-700">
          <Package size={17} />
          Fresh food listings
        </span>
      </section>

      {/* Loading */}
      {loading && hasLoaded ? <Loader text="Loading donations..." /> : error ? (
        /* Error */
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-12 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : donations.length > 0 ? (
        <>
          {/* Donation Cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {donations.map((donation) => {
              const request = donation.my_active_request;

              return (
                <article
                  key={donation.id}
                  onClick={() => handleViewDonation(donation)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleViewDonation(donation);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm"
                >
                  <div className="relative">
                    <img
                      src={donation.image || FALLBACK_IMAGE}
                      alt={donation.name}
                      className="h-44 w-full rounded-xl object-cover"
                    />

                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-green-700 shadow-sm">
                      {donation.status === "PARTIALLY_RESERVED"
                        ? "Partially Reserved"
                        : "Available"}
                    </span>
                  </div>

                  <div className="p-2">
                    <div className="mb-3">
                      <h3 className="flex items-center gap-2 text-base font-bold text-gray-900">
                        <Utensils
                          size={17}
                          className="shrink-0 text-green-600"
                        />
                        {donation.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {donation.type}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <UserIcon />
                        <span>{donation.donor}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users
                          size={16}
                          className="shrink-0 text-gray-400"
                        />
                        <span>
                          {donation.servings}{" "}
                          {donation.unit || "servings"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CalendarDays
                          size={16}
                          className="shrink-0 text-gray-400"
                        />
                        <span>{donation.pickupDate}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock3
                          size={16}
                          className="shrink-0 text-gray-400"
                        />
                        <span>Pickup before {donation.pickupTime}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin
                          size={16}
                          className="shrink-0 text-gray-400"
                        />
                        <span>{donation.location}</span>
                      </div>
                    </div>

                    {/* Request Status */}
                    {request && (
                      <div className="mt-4 rounded-lg bg-green-50 p-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
                          <CheckCircle2 size={16} />
                          Request Submitted
                        </div>

                        <p className="mt-1 text-xs text-green-700">
                          You requested {request.quantity}{" "}
                          {donation.unit || "servings"}.
                        </p>

                        <p className="mt-1 text-xs text-green-700">
                          Status: {request.status}
                        </p>
                      </div>
                    )}

                    {/* Request Pickup */}
                    <button
                      type="button"
                      disabled={Boolean(request)}
                      onClick={(e) => {
                        e.stopPropagation();

                        if (!request) {
                          openRequestModal(donation);
                        }
                      }}
                      className={`mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                        request
                          ? "cursor-not-allowed bg-green-50 text-green-700"
                          : "bg-green-600 text-white hover:bg-green-700"
                      }`}
                    >
                      {request ? (
                        <>
                          <CheckCircle2 size={17} />
                          Request Submitted
                        </>
                      ) : (
                        "Request Pickup"
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-gray-500">
                Page {pagination.currentPage} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((prev) =>
                      Math.min(pagination.totalPages, prev + 1)
                    )
                  }
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Empty State */
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
          <Search size={38} className="mx-auto text-gray-300" />

          <h3 className="mt-4 text-lg font-semibold text-gray-800">
            No donations found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Try changing your search or filters.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-sm font-semibold text-green-700 hover:text-green-800"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* View Donation Modal */}
      <ModalPresence>{viewDonation && (
        <ViewDonationModal donation={viewDonation} onClose={closeViewDonation} />
      )}</ModalPresence>

      {/* Request Pickup Modal */}
      <ModalPresence>{selectedDonation && (
        <div
          className="kb-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={closeRequestModal}
        >
          <div
            className="kb-modal-panel w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Request Food Pickup
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Send a pickup request to the donor
                </p>
              </div>

              <button
                type="button"
                disabled={submittingRequest}
                onClick={closeRequestModal}
                className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <form
              onSubmit={handleSubmitRequest}
              className="p-5 sm:p-6"
            >
              {/* Donation Info */}
              <div className="mb-5 flex items-center gap-4 rounded-xl bg-green-50 p-3">
                <img
                  src={selectedDonation.image || FALLBACK_IMAGE}
                  alt={selectedDonation.name}
                  className="h-16 w-16 rounded-lg object-cover"
                />

                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900">
                    {selectedDonation.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {selectedDonation.donor}
                  </p>

                  <p className="mt-1 text-xs font-medium text-green-700">
                    {selectedDonation.servings}{" "}
                    {selectedDonation.unit || "servings"} available
                  </p>
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-5">
                <label
                  htmlFor="servings"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  How much food do you need?
                </label>

                <input
                  id="servings"
                  type="number"
                  min="1"
                  max={selectedDonation.servings}
                  required
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  placeholder="Enter quantity"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />

                <p className="mt-2 text-xs text-gray-400">
                  Maximum: {selectedDonation.servings}{" "}
                  {selectedDonation.unit || "servings"}
                </p>
              </div>

              {/* Message */}
              <div className="mb-6">
                <label
                  htmlFor="donorMessage"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                >
                  <MessageSquare size={16} />
                  Message to donor

                  <span className="font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <textarea
                  id="donorMessage"
                  rows="4"
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell the donor about your pickup requirements..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {message.length}/500
                </p>
              </div>

              {/* API Error */}
              {requestError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {requestError}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={submittingRequest}
                  onClick={closeRequestModal}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    submittingRequest ||
                    !servings ||
                    !Number.isInteger(Number(servings)) ||
                    Number(servings) < 1 ||
                    Number(servings) > selectedDonation.servings
                  }
                  className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingRequest
                    ? "Submitting..."
                    : "Send Pickup Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}</ModalPresence>
    </div>
  );
}

function UserIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-gray-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
