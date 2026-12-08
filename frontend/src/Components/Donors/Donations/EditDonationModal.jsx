
import { useEffect, useRef, useState } from "react";
import { formatLocalDateTime } from "../../../features/donations/donationDates";
import { X, UploadCloud, Trash2, ImagePlus } from "lucide-react";
import DonationImage from "../../Common/DonationImage";

const initialForm = {
  title: "",
  description: "",
  food_category: "Meal",
  quantity: "",
  unit: "PLATES",
  prepared_at: "",
  expiry_at: "",
  pickup_address: "",
  city: "",
  state: "",
  pincode: "",
  pickup_start_time: "",
  pickup_end_time: "",
};

function EditDonationModal({
  donation,
  onClose,
  onSave,
  isSaving = false,
}) {
  const [form, setForm] = useState(() => ({ ...initialForm,
      title: donation.title || "",
      description: donation.description || "",
      food_category: donation.food_category || "Meal",
      quantity: donation.quantity ?? "",
      unit: donation.unit || "PLATES",
      prepared_at: formatLocalDateTime(donation.prepared_at),
      expiry_at: formatLocalDateTime(donation.expiry_at),
      pickup_address: donation.pickup_address || "",
      city: donation.city || "",
      state: donation.state || "",
      pincode: donation.pincode || "",
      pickup_start_time: formatLocalDateTime(donation.pickup_start_time),
      pickup_end_time: formatLocalDateTime(donation.pickup_end_time),
  }));
  const [originalImages] = useState(() => donation.images || []);
  const [existingImages, setExistingImages] = useState(originalImages);
  const [newImages, setNewImages] = useState([]);
  const [error, setError] = useState("");

  const previewUrls = useRef(new Set());

  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    const validFiles = selectedFiles.filter((file) => {
      const validType = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type);

      if (!validType) {
        setError("Only JPG, PNG and WEBP images are allowed.");
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Each image must be smaller than 5 MB.");
        return false;
      }

      return true;
    });

    const remainingSlots =
      5 - existingImages.length - newImages.length;

    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      setError("You can upload a maximum of 5 images.");
    } else if (validFiles.length === selectedFiles.length) {
      setError("");
    }

    const previews = filesToAdd.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrls.current.add(url);
      return { file, url };
    });
    setNewImages((prev) => [...prev, ...previews]);

    // Allows selecting the same file again after removing it.
    e.target.value = "";
  };

  const removeExistingImage = (imageId) => {
    if (isSaving) return;

    setExistingImages((prev) =>
      prev.filter((image) => image.id !== imageId)
    );
  };

  const removeNewImage = (index) => {
    if (isSaving) return;

    setNewImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isSaving) return;

    setError("");

    if (!form.title.trim()) {
      return setError("Please enter the donation title.");
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) <= 0
    ) {
      return setError("Quantity must be a positive whole number.");
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      return setError("Please enter a valid 6-digit pincode.");
    }

    if (
      form.prepared_at &&
      new Date(form.prepared_at) > new Date()
    ) {
      return setError("Prepared date cannot be in the future.");
    }

    if (new Date(form.expiry_at) <= new Date()) {
      return setError("Expiry date must be in the future.");
    }

    if (new Date(form.pickup_start_time) <= new Date()) {
      return setError("Pickup start time must be in the future.");
    }

    if (
      new Date(form.pickup_end_time) <=
      new Date(form.pickup_start_time)
    ) {
      return setError("Pickup end time must be after start time.");
    }

    if (
      new Date(form.pickup_end_time) >
      new Date(form.expiry_at)
    ) {
      return setError("Pickup must end before food expiry.");
    }

    const retainedIds = new Set(existingImages.map(({ id }) => id));
    onSave?.({
      ...form,
      quantity: Number(form.quantity),
      removedImageIds: originalImages.filter(({ id }) => !retainedIds.has(id)).map(({ id }) => id),
      newImages: newImages.map(({ file }) => file),
    });
  };

  const handleClose = () => {
    if (isSaving) return;
    onClose?.();
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700";

  if (!donation) return null;

  return (
    <div
      className="kb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={handleClose}
    >
      <div
        className="kb-modal-panel max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Edit Donation
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Update your food donation details.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Close modal"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">

          {/* Food Details */}
          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">
              Food Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Donation Title *
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  disabled={isSaving}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Food Category *
                </label>

                <select
                  name="food_category"
                  value={form.food_category}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  disabled={isSaving}
                >
                  {[
                    "Meal",
                    "Breakfast",
                    "Snacks",
                    "Fruits",
                    "Bakery",
                    "Other",
                  ].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Quantity *
                </label>

                <input
                  type="number"
                  name="quantity"
                  min="1"
                  value={form.quantity}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  disabled={isSaving}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Unit *
                </label>

                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  disabled={isSaving}
                >
                  {[
                    "PLATES",
                    "KG",
                    "PACKETS",
                    "BOXES",
                    "LITRES",
                  ].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  className={inputClass}
                  placeholder="Describe the food..."
                  disabled={isSaving}
                />
              </div>
            </div>
          </section>

          {/* Images */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">
                Donation Images
              </h3>

              <span className="text-xs text-gray-500">
                {existingImages.length + newImages.length}/5 images
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {existingImages.map((image) => (
                <div key={image.id} className="relative">
                  <DonationImage
                    src={image.url}
                    alt="Existing donation photo"
                    className="h-28 w-full rounded-lg"
                  />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(image.id)}
                    disabled={isSaving}
                    className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow disabled:opacity-40"
                    aria-label="Remove existing image"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}

              {newImages.map((image, index) => (
                <div
                  key={image.url}
                  className="relative"
                >
                  <DonationImage
                    src={image.url}
                    alt="New donation photo"
                    className="h-28 w-full rounded-lg"
                  />

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    disabled={isSaving}
                    className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow disabled:opacity-40"
                    aria-label="Remove new image"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}

              {existingImages.length + newImages.length < 5 && (
                <label
                  className={`flex h-28 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-500 transition ${
                    isSaving
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:border-green-500 hover:bg-green-50"
                  }`}
                >
                  <ImagePlus size={24} />

                  <span className="mt-2 text-xs font-medium">
                    Add Image
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={isSaving}
                  />
                </label>
              )}
            </div>

            <p className="mt-2 text-xs text-gray-400">
              JPG, PNG or WEBP. Maximum 5 MB per image.
            </p>
          </section>

          {/* Dates */}
          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">
              Food & Pickup Schedule
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["prepared_at", "Prepared At"],
                ["expiry_at", "Expiry At *"],
                ["pickup_start_time", "Pickup Start Time *"],
                ["pickup_end_time", "Pickup End Time *"],
              ].map(([name, label]) => (
                <div key={name}>
                  <label className={labelClass}>
                    {label}
                  </label>

                  <input
                    type="datetime-local"
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    className={inputClass}
                    required={name !== "prepared_at"}
                    disabled={isSaving}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Pickup Location */}
          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">
              Pickup Location
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Pickup Address *
                </label>

                <textarea
                  name="pickup_address"
                  value={form.pickup_address}
                  onChange={handleChange}
                  rows={2}
                  className={inputClass}
                  required
                  disabled={isSaving}
                />
              </div>

              {[
                ["city", "City"],
                ["state", "State"],
                ["pincode", "Pincode"],
              ].map(([name, label]) => (
                <div key={name}>
                  <label className={labelClass}>
                    {label} *
                  </label>

                  <input
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    className={inputClass}
                    required
                    maxLength={name === "pincode" ? 6 : undefined}
                    disabled={isSaving}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Error */}
          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Footer */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSaving}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Updating...
                </>
              ) : (
                <>
                  <UploadCloud size={17} />
                  Update Donation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditDonationModal;
