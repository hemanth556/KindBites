import ModalPresence from "../../Components/Common/ModalPresence";
import { useDonationDetailsQuery, useMyDonationsQuery } from "../../features/donations/donationsApi";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
  Plus,
  Search,
  Package,
  CheckCircle,
  Clock,
  HandHeart,
  Eye,
  Pencil,
  Filter,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Loader from "../../Components/Common/Loader";
import DonationImage from "../../Components/Common/DonationImage";
import ViewDonationModal from "../../Components/Donors/Donations/ViewDonationModal";
import EditDonationModal from "../../Components/Donors/Donations/EditDonationModal";
import { serializeDonationDates } from "../../features/donations/donationDates";
import { getDonationCover } from "../../features/donations/donationImages";
import donationService from "../../services/donationService";

const statusStyles = {
  AVAILABLE: "bg-green-100 text-green-700",
  PARTIALLY_RESERVED: "bg-green-100 text-green-700",
  FULLY_RESERVED: "bg-orange-100 text-orange-700",
  COMPLETED: "bg-blue-100 text-blue-700",
  EXPIRED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const statusLabels = {
  AVAILABLE: "Available",
  PARTIALLY_RESERVED: "Partially Reserved",
  FULLY_RESERVED: "Fully Reserved",
  COMPLETED: "Completed",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
};

const filters = [
  { label: "All", value: "" },
  { label: "Available", value: "AVAILABLE" },
  { label: "Fully Reserved", value: "FULLY_RESERVED" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Expired", value: "EXPIRED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function MyDonations() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [page, setPage] = useState(1);

  const [actionLoading, setActionLoading] = useState(false);

  const [selectedDonation, setSelectedDonation] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (search.trim() === submittedSearch) return;
    const timer = setTimeout(() => {
      setSubmittedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, submittedSearch]);

  const query = useMyDonationsQuery({
    page,
    limit: 10,
    search: submittedSearch,
    images: "cover",
    status: activeFilter || undefined,
    sortBy: "created_at",
    sortOrder: "desc",
  }, { refetchOnMountOrArgChange: 30 });
  const details = useDonationDetailsQuery(selectedDonation?.id, { skip: !selectedDonation });
  const donations = query.currentData?.donations || [];
  const summaryData = query.currentData?.summary || {};
  const pagination = query.currentData?.pagination || { currentPage: page, totalPages: 1, totalRecords: 0 };
  const loading = query.isFetching && !query.currentData;
  const hasLoaded = Boolean(query.data);
  const error = query.error && (query.error.data?.message || "Unable to load donations. Please try again.");
  const fetchDonations = query.refetch;

  // Summary cards
  const summary = [
    {
      title: "Total Donations",
      value: summaryData.totalDonations || 0,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Available",
      value: summaryData.available || 0,
      icon: Clock,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Fully Reserved",
      value: summaryData.fullyReserved || 0,
      icon: HandHeart,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Completed",
      value: summaryData.completed || 0,
      icon: CheckCircle,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  // View donation
  const handleViewDonation = (donation) => {
    setSelectedDonation(donation);
    setActiveModal("view");
  };

  // Edit donation
  const handleEditDonation = (donation) => {
    if (
      !["AVAILABLE", "PARTIALLY_RESERVED"].includes(donation.status)
    ) {
      toast.error("This donation cannot be edited.");
      return;
    }

    setSelectedDonation(donation);
    setActiveModal("edit");
  };

  // Close modal
  const handleCloseModal = () => {
    if (actionLoading) return;

    setActiveModal(null);
    setSelectedDonation(null);
  };

  // Update donation
  const handleSaveDonation = async (updatedData) => {
    const donation = details.currentData;
    if (!donation || actionLoading) return;

    try {
      setActionLoading(true);

      const formData = new FormData();
      const donationFields = serializeDonationDates(updatedData);

      const fields = [
        "title",
        "description",
        "food_category",
        "quantity",
        "unit",
        "prepared_at",
        "expiry_at",
        "pickup_address",
        "city",
        "state",
        "pincode",
        "pickup_start_time",
        "pickup_end_time",
      ];

      fields.forEach((field) => {
        if (
          donationFields[field] !== undefined &&
          donationFields[field] !== null
        ) {
          formData.append(field, donationFields[field]);
        }
      });

      formData.append(
        "removeImageIds",
        JSON.stringify(updatedData.removedImageIds)
      );

      // Add newly selected images
      (updatedData.newImages || []).forEach((image) => {
        formData.append("images", image);
      });

      await donationService.updateDonation(
        donation.id,
        formData
      );

      toast.success("Donation updated successfully!");

      setActiveModal(null);
      setSelectedDonation(null);
    } catch (err) {
      console.error("Update donation error:", err);

      toast.error(
        err.response?.data?.message ||
          "Failed to update donation. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Open cancellation confirmation
  const handleDeleteClick = (donation) => {
    setDeleteTarget(donation);
  };

  // Close cancellation confirmation
  const handleCancelDelete = () => {
    if (actionLoading) return;
    setDeleteTarget(null);
  };

  // Cancel donation
  const handleConfirmDelete = async () => {
    if (!deleteTarget || actionLoading) return;

    try {
      setActionLoading(true);

      await donationService.cancelDonation(deleteTarget.id);

      toast.success("Donation cancelled successfully!");

      setDeleteTarget(null);
    } catch (err) {
      console.error("Cancel donation error:", err);

      toast.error(
        err.response?.data?.message ||
          "Unable to cancel donation."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleFilterChange = (value) => {
    setActiveFilter(value);
    setPage(1);
  };

  if (loading && !hasLoaded) return <Loader text="Loading donations..." />;

  return (
    <div className="mx-auto max-w-[1500px]">

      {/* Page Heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Donations
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage all your food donations.
          </p>
        </div>

        <Link
          to="/donor/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          <Plus size={19} />
          Add Donation
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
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
      </div>

      {/* Donations Container */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        {/* Search Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Donations
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your listed food donations.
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search donations..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 px-5 py-4 sm:px-6">
          {filters.map((filter) => (
            <button
              key={filter.value || "all"}
              type="button"
              onClick={() => handleFilterChange(filter.value)}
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

        {loading && hasLoaded && <Loader text="Loading donations..." />}

        {/* Error */}
        {!loading && error && (
          <div className="py-12 text-center">
            <p className="font-medium text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchDonations}
              className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-6 py-4">Food Details</th>
                    <th className="px-6 py-4">Donation ID</th>
                    <th className="px-6 py-4">Quantity</th>
                    <th className="px-6 py-4">Posted Date</th>
                    <th className="px-6 py-4">Pickup Before</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {donations.map((donation) => (
                    <tr
                      key={donation.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <DonationImage
                            src={getDonationCover(donation)}
                            className="h-12 w-14 rounded-lg"
                          />

                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {donation.title}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {donation.food_category}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {donation.id}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {donation.quantity} {donation.unit}

                        <p className="mt-1 text-xs text-green-600">
                          {donation.available_quantity} available
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(donation.created_at)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDateTime(donation.pickup_end_time)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[donation.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {statusLabels[donation.status] ||
                            donation.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            title="View donation"
                            onClick={() => handleViewDonation(donation)}
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit donation"
                            onClick={() => handleEditDonation(donation)}
                            disabled={
                              !["AVAILABLE", "PARTIALLY_RESERVED"].includes(
                                donation.status
                              )
                            }
                            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Cancel donation"
                            onClick={() => handleDeleteClick(donation)}
                            disabled={[
                              "COMPLETED",
                              "CANCELLED",
                              "EXPIRED",
                            ].includes(donation.status)}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {donations.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center">
                        <Filter
                          className="mx-auto mb-3 text-gray-300"
                          size={30}
                        />

                        <p className="font-semibold text-gray-700">
                          No donations found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your search or status filter.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-3 md:hidden">
              {donations.map((donation) => (
                <article
                  key={donation.id}
                  className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <DonationImage
                      src={getDonationCover(donation)}
                      className="h-16 w-16 rounded-lg"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="break-words font-semibold text-gray-900">
                          {donation.title}
                        </h3>

                        <span
                          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                            statusStyles[donation.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {statusLabels[donation.status] ||
                            donation.status}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-gray-500">
                        {donation.food_category} · {donation.id}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                    <div>
                      <p className="text-xs text-gray-500">Quantity</p>
                      <p className="mt-0.5 text-gray-800">
                        {donation.quantity} {donation.unit}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Available</p>
                      <p className="mt-0.5 text-gray-800">
                        {donation.available_quantity}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Posted</p>
                      <p className="mt-0.5 text-gray-800">
                        {formatDate(donation.created_at)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Pickup before
                      </p>
                      <p className="mt-0.5 text-gray-800">
                        {formatDateTime(donation.pickup_end_time)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      title="View donation"
                      onClick={() => handleViewDonation(donation)}
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={18} />
                    </button>

                    <button
                      type="button"
                      title="Edit donation"
                      onClick={() => handleEditDonation(donation)}
                      disabled={
                        !["AVAILABLE", "PARTIALLY_RESERVED"].includes(
                          donation.status
                        )
                      }
                      className="rounded-lg p-2 text-green-600 hover:bg-green-50 disabled:opacity-30"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      type="button"
                      title="Cancel donation"
                      onClick={() => handleDeleteClick(donation)}
                      disabled={[
                        "COMPLETED",
                        "CANCELLED",
                        "EXPIRED",
                      ].includes(donation.status)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-30"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </article>
              ))}

              {donations.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-500">
                  No donations found.
                </p>
              )}
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-800">
                  {donations.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-800">
                  {pagination.totalRecords}
                </span>{" "}
                donations
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* View Modal */}
      <ModalPresence>{activeModal === "view" && selectedDonation && (
        <ViewDonationModal
          donation={details.currentData ?? selectedDonation}
          photosLoading={details.isFetching && !details.currentData}
          photosError={details.isError && !details.currentData}
          retryPhotos={details.refetch}
          onClose={handleCloseModal}
        />
      )}</ModalPresence>

      {/* Edit Modal */}
      <ModalPresence>{activeModal === "edit" && selectedDonation && (details.currentData ? (
        <EditDonationModal
          key={selectedDonation.id}
          donation={details.currentData}
          onClose={handleCloseModal}
          onSave={handleSaveDonation}
          isSaving={actionLoading}
        />
      ) : (
        <div className="kb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5" onClick={handleCloseModal}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit donation"
            className="kb-modal-panel w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {details.isError
              ? <p role="alert" className="text-sm text-red-700">{details.error.data?.message || "Unable to load this donation."}</p>
              : <Loader text="Loading donation details…" />}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="kb-button" onClick={handleCloseModal}>Close</button>
              {details.isError && (
                <button type="button" className="kb-button kb-button-primary" onClick={details.refetch}>Try again</button>
              )}
            </div>
          </div>
        </div>
      ))}</ModalPresence>

      {/* Cancel Confirmation */}
      <ModalPresence>{deleteTarget && (
        <div
          className="kb-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          onClick={handleCancelDelete}
        >
          <div
            className="kb-modal-panel w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <Trash2 size={22} className="text-red-600" />
            </div>

            <h3 className="text-lg font-bold text-gray-900">
              Cancel Donation?
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to cancel{" "}
              <span className="font-semibold text-gray-800">
                {deleteTarget.title}
              </span>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelDelete}
                disabled={actionLoading}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Donation
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Cancelling...
                  </span>
                ) : (
                  "Cancel Donation"
                )}
              </button>
            </div>
          </div>
        </div>
      )}</ModalPresence>
    </div>
  );
}

export default MyDonations;
