
import { X, MapPin, Calendar, Clock } from "lucide-react";
import DonationImage from "../../Common/DonationImage";

const statusStyles = {
  AVAILABLE: "bg-green-100 text-green-700",
  PARTIALLY_RESERVED: "bg-orange-100 text-orange-700",
  FULLY_RESERVED: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-purple-100 text-purple-700",
  EXPIRED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const formatDate = (value) => {
  if (!value) return "Not provided";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function ViewDonationModal({ donation, onClose, photosLoading, photosError, retryPhotos }) {
  if (!donation) return null;

  const totalQuantity = Number(donation.quantity || 0);
  const reservedQuantity = Number(donation.reserved_quantity || 0);
  const pickedUpQuantity = Number(donation.picked_up_quantity || 0);

  const availableQuantity = Math.max(
    0,
    totalQuantity - reservedQuantity - pickedUpQuantity
  );

  return (
    <div
      className="kb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="kb-modal-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Donation Details
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              View complete donation information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close modal"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* Images */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(donation.images?.length ? donation.images : [{ id: "fallback" }]).map((image, index) => (
              <DonationImage
                key={image.id || image.path || index}
                src={image.url}
                alt={image.url ? `${donation.title}, photo ${index + 1}` : "Food photo unavailable"}
                className="h-36 w-full rounded-xl"
              />
            ))}
          </div>
          {photosLoading && <p role="status" className="text-sm text-gray-600">Loading photos…</p>}
          {photosError && (
            <p role="alert" className="text-sm text-gray-600">
              Unable to load the full gallery.{" "}
              <button type="button" className="font-semibold text-green-700 underline" onClick={retryPhotos}>Try again</button>
            </p>
          )}

          {/* Title and Status */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {donation.title}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Donation ID: {donation.id}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                statusStyles[donation.status] ||
                "bg-gray-100 text-gray-700"
              }`}
            >
              {donation.status?.replaceAll("_", " ")}
            </span>
          </div>

          {/* Quantity Details */}
          <section>
            <h4 className="mb-3 text-sm font-semibold text-gray-900">
              Food Information
            </h4>

            <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
              <Info
                label="Food Category"
                value={donation.food_category}
              />

              <Info
                label="Total Quantity"
                value={`${totalQuantity} ${donation.unit}`}
              />

              <Info
                label="Reserved Quantity"
                value={`${reservedQuantity} ${donation.unit}`}
              />

              <Info
                label="Picked Up Quantity"
                value={`${pickedUpQuantity} ${donation.unit}`}
              />

              <Info
                label="Available Quantity"
                value={`${availableQuantity} ${donation.unit}`}
              />
            </div>

            {donation.description && (
              <div className="mt-4">
                <p className="text-xs font-medium text-gray-500">
                  Description
                </p>
                <p className="mt-1 text-sm leading-6 text-gray-700">
                  {donation.description}
                </p>
              </div>
            )}
          </section>

          {/* Dates */}
          <section>
            <h4 className="mb-3 text-sm font-semibold text-gray-900">
              Food & Pickup Schedule
            </h4>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Info
                icon={<Calendar size={16} />}
                label="Prepared At"
                value={formatDate(donation.prepared_at)}
              />

              <Info
                icon={<Calendar size={16} />}
                label="Expiry At"
                value={formatDate(donation.expiry_at)}
              />

              <Info
                icon={<Clock size={16} />}
                label="Pickup Starts"
                value={formatDate(donation.pickup_start_time)}
              />

              <Info
                icon={<Clock size={16} />}
                label="Pickup Ends"
                value={formatDate(donation.pickup_end_time)}
              />
            </div>
          </section>

          {/* Pickup Address */}
          <section>
            <h4 className="mb-3 text-sm font-semibold text-gray-900">
              Pickup Location
            </h4>

            <div className="flex gap-3 rounded-xl bg-gray-50 p-4">
              <MapPin
                className="mt-0.5 shrink-0 text-green-600"
                size={20}
              />

              <div>
                <p className="text-sm font-medium text-gray-800">
                  {donation.pickup_address}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {[
                    donation.city,
                    donation.state,
                    donation.pincode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>
          </section>

          {/* Created Date */}
          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500">
              Created on: {formatDate(donation.created_at)}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-100 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-gray-400">
        {icon}
        <p className="text-xs font-medium">{label}</p>
      </div>

      <p className="mt-1.5 break-words text-sm font-semibold text-gray-800">
        {value ?? "Not provided"}
      </p>
    </div>
  );
}

export default ViewDonationModal;
