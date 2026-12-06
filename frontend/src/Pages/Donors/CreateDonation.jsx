
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  Upload,
  X,
  CalendarDays,
  Loader2,
} from "lucide-react";

import { formatLocalDateTime, serializeDonationDates } from "../../features/donations/donationDates";
import donationService from "../../services/donationService";

function CreateDonation() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    food_category: "Meal",
    quantity: "",
    unit: "PLATES",
    prepared_at: "",
    expiry_at: "",
    description: "",
    pickup_address: "",
    city: "",
    state: "",
    pincode: "",
    pickup_start_time: "",
    pickup_end_time: "",
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const previewUrlsRef = useRef([]);

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-800";

  const currentDateTime = () => formatLocalDateTime(new Date());

  // Cleanup image preview URLs
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Handle multiple image uploads
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (!selectedFiles.length) return;

    setError("");

    const validFiles = [];

    for (const file of selectedFiles) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        toast.error(`${file.name}: Only JPG, PNG and WEBP are allowed.`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}: Image must be less than 5 MB.`);
        continue;
      }

      validFiles.push(file);
    }

    const remainingSlots = 5 - images.length;
    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      toast.error("You can upload a maximum of 5 images.");
    }

    if (filesToAdd.length > 0) {
      const newPreviews = filesToAdd.map((file) => {
        const url = URL.createObjectURL(file);

        previewUrlsRef.current.push(url);

        return {
          file,
          url,
        };
      });

      setImages((prev) => [...prev, ...filesToAdd]);

      setImagePreviews((prev) => [
        ...prev,
        ...newPreviews,
      ]);
    }

    e.target.value = "";
  };

  // Remove an uploaded image
  const removeImage = (index) => {
    const url = imagePreviews[index].url;

    URL.revokeObjectURL(url);

    previewUrlsRef.current = previewUrlsRef.current.filter(
      (previewUrl) => previewUrl !== url
    );

    setImages((prev) =>
      prev.filter((_, i) => i !== index)
    );

    setImagePreviews((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Reset form
  const resetForm = () => {
    previewUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    previewUrlsRef.current = [];

    setImages([]);
    setImagePreviews([]);
    setError("");

    setFormData({
      title: "",
      food_category: "Meal",
      quantity: "",
      unit: "PLATES",
      prepared_at: "",
      expiry_at: "",
      description: "",
      pickup_address: "",
      city: "",
      state: "",
      pincode: "",
      pickup_start_time: "",
      pickup_end_time: "",
    });
  };

  // Validate and submit donation
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (
      !Number.isInteger(Number(formData.quantity)) ||
      Number(formData.quantity) <= 0
    ) {
      setError("Please enter a valid whole-number quantity.");
      return;
    }

    if (
      formData.prepared_at &&
      new Date(formData.prepared_at) > new Date()
    ) {
      setError("Prepared date cannot be in the future.");
      return;
    }

    const expiry = new Date(formData.expiry_at);
    const pickupStart = new Date(formData.pickup_start_time);
    const pickupEnd = new Date(formData.pickup_end_time);

    if (expiry <= new Date()) {
      setError("Expiry date must be in the future.");
      return;
    }

    if (pickupStart < new Date()) {
      setError("Pickup start time must be in the future.");
      return;
    }

    if (pickupEnd <= pickupStart) {
      setError("Pickup end time must be after pickup start time.");
      return;
    }

    if (pickupEnd > expiry) {
      setError("Pickup must end before the food expires.");
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    try {
      setLoading(true);

      const donationData = new FormData();

      Object.entries(serializeDonationDates(formData)).forEach(([key, value]) => {
        donationData.append(key, value);
      });

      images.forEach((image) => {
        donationData.append("images", image);
      });

      const response = await donationService.createDonation(
        donationData
      );

      toast.success(
        response.message || "Donation created successfully!"
      );

      resetForm();

      navigate("/donor/donations");

    } catch (err) {
      console.error("Create donation error:", err);

      toast.error(
        err.response?.data?.message || (err.response?.status === 413
          ? "The upload is too large. Try smaller images."
          : "Failed to create donation. Please try again.")
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1500px]">

      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900">
          Add Food Donation
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          List your surplus food for NGOs and volunteers.
        </p>
      </div>

      {/* Donation Form */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">

        <form onSubmit={handleSubmit}>

          {/* Food Details */}
          <h2 className="mb-4 text-base font-bold text-gray-900">
            Food Details
          </h2>

          <div className="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <label className={labelClass}>
                Food Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Veg Biryani"
                required
                maxLength={150}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Food Category <span className="text-red-500">*</span>
              </label>

              <select
                name="food_category"
                value={formData.food_category}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="Meal">Meal</option>
                <option value="Rice">Rice</option>
                <option value="Snacks">Snacks</option>
                <option value="Bakery">Bakery</option>
                <option value="Fruits">Fruits</option>
                <option value="Vegetables">Vegetables</option>
                <option value="Beverages">Beverages</option>
                <option value="Other">Other</option>
              </select>
            </div>

          </div>

          <div className="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <label className={labelClass}>
                Quantity <span className="text-red-500">*</span>
              </label>

              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="e.g. 100"
                min="1"
                step="1"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Unit <span className="text-red-500">*</span>
              </label>

              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="PLATES">Plates</option>
                <option value="KG">Kilograms (KG)</option>
                <option value="GRAMS">Grams</option>
                <option value="LITRES">Litres</option>
                <option value="PACKETS">Packets</option>
                <option value="BOXES">Boxes</option>
                <option value="PIECES">Pieces</option>
              </select>
            </div>

          </div>

          {/* Food Timing */}
          <h2 className="mb-4 mt-7 text-base font-bold text-gray-900">
            Food Timing
          </h2>

          <div className="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <label className={labelClass}>
                Prepared At
              </label>

              <div className="relative">
                <input
                  type="datetime-local"
                  name="prepared_at"
                  value={formData.prepared_at}
                  onChange={handleChange}
                  max={currentDateTime()}
                  className={`${inputClass} pr-10`}
                />

                <CalendarDays
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Expiry At <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  type="datetime-local"
                  name="expiry_at"
                  value={formData.expiry_at}
                  onChange={handleChange}
                  min={currentDateTime()}
                  required
                  className={`${inputClass} pr-10`}
                />

                <CalendarDays
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

          </div>

          {/* Pickup Details */}
          <h2 className="mb-4 mt-7 text-base font-bold text-gray-900">
            Pickup Details
          </h2>

          <div className="mb-5">
            <label className={labelClass}>
              Pickup Address <span className="text-red-500">*</span>
            </label>

            <textarea
              name="pickup_address"
              value={formData.pickup_address}
              onChange={handleChange}
              placeholder="Enter complete pickup address"
              rows={2}
              required
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <label className={labelClass}>
                City <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. Bengaluru"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                State <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="e.g. Karnataka"
                required
                className={inputClass}
              />
            </div>

          </div>

          <div className="mb-5 sm:w-1/2">
            <label className={labelClass}>
              Pincode <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="e.g. 560001"
              maxLength={6}
              required
              className={inputClass}
            />
          </div>

          <div className="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div>
              <label className={labelClass}>
                Pickup Start Time <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  type="datetime-local"
                  name="pickup_start_time"
                  value={formData.pickup_start_time}
                  onChange={handleChange}
                  min={currentDateTime()}
                  required
                  className={`${inputClass} pr-10`}
                />

                <CalendarDays
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Pickup End Time <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  type="datetime-local"
                  name="pickup_end_time"
                  value={formData.pickup_end_time}
                  onChange={handleChange}
                  min={formData.pickup_start_time || currentDateTime()}
                  required
                  className={`${inputClass} pr-10`}
                />

                <CalendarDays
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

          </div>

          {/* Description */}
          <div className="mb-6 mt-7">
            <label className={labelClass}>
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the food, ingredients or any special instructions..."
              rows={4}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Image Upload */}
          <div className="mb-7">

            <label className={labelClass}>
              Upload Food Images
            </label>

            <div className="flex flex-wrap items-start gap-4">

              {imagePreviews.map((preview, index) => (
                <div
                  key={preview.url}
                  className="relative h-28 w-32 overflow-hidden rounded-xl border border-gray-200"
                >
                  <img
                    src={preview.url}
                    alt={`Food preview ${index + 1}`}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute right-1 top-1 rounded-full bg-white p-1 text-red-500 shadow"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}

              {images.length < 5 && (
                <label className="flex h-28 w-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 transition hover:border-green-500 hover:bg-green-50">

                  <Upload size={22} className="text-gray-500" />

                  <span className="mt-2 text-xs font-semibold text-gray-600">
                    Upload Image
                  </span>

                  <span className="mt-1 text-[10px] text-gray-400">
                    Max 5 MB
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}

            </div>

            <p className="mt-2 text-xs text-gray-400">
              Upload up to 5 clear food images. JPG, PNG or WEBP.
            </p>
          </div>

          {/* Validation Error */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">

            <button
              type="button"
              onClick={resetForm}
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-7 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Creating Donation...
                </>
              ) : (
                "Submit Donation"
              )}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateDonation;
