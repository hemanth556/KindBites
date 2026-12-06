
import api from "../api/axios.js";

const createDonation = async (formData) => {
    const response = await api.post("/donations", formData);
    return response.data;
};

const updateDonation = async (id, formData) => {
    const response = await api.put(`/donations/${id}`, formData);
    return response.data;
};

const cancelDonation = async (id) => {
    const response = await api.patch(`/donations/${id}/cancel`);
    return response.data;
};

const createPickupRequest = async (payload) => {
    const response = await api.post("/pickup-requests", payload);
    return response.data;
};

const cancelPickupRequest = async (id) => {
    const response = await api.patch(`/pickup-requests/${id}/cancel`);
    return response.data;
};
const updatePickupRequestStatus = async (id, status) => {
    const response = await api.patch(
        `/pickup-requests/${id}/status`,
        { status }
    );

    return response.data;
};

// Mark an approved request as picked up
const completePickupRequest = async (id) => {
    const response = await api.patch(
        `/pickup-requests/${id}/complete`
    );

    return response.data;
};

// Report that food was not collected
const reportPickupNotCollected = async (id, reason = null) => {
    const response = await api.patch(
        `/pickup-requests/${id}/not-collected`,
        { reason }
    );

    return response.data;
};

// Record food distribution
const recordDistribution = async (pickupRequestId, payload) => {
  const response = await api.post(
    `/distributions/${pickupRequestId}/updates`,
    payload
  );

  return response.data;
};

export default {
    createDonation,
    updateDonation,
    cancelDonation,
    createPickupRequest,
    cancelPickupRequest,
    updatePickupRequestStatus,
    completePickupRequest,
    reportPickupNotCollected,
    recordDistribution,

};
