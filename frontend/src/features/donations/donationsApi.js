import { createApi } from "@reduxjs/toolkit/query/react";
import api from "../../api/axios.js";

function resource(build, url, tags) {
  return build.query({
    query: (params) => ({ url, params }),
    providesTags: tags,
  });
}

export const donationsApi = createApi({
  reducerPath: "donationsApi",
  tagTypes: ["Donations", "Requests", "Distributions"],
  refetchOnMountOrArgChange: true,
  baseQuery: async (request, { signal }) => {
    try {
      const { responseKey = "data", ...config } = request;
      const response = await api.request({ ...config, signal });
      return { data: response.data[responseKey] };
    } catch (error) {
      return { error: { status: error.response?.status || "NETWORK_ERROR", data: error.response?.data } };
    }
  },
  endpoints: (build) => ({
    myDonations: resource(build, "/donations/my", ["Donations"]),
    donationDetails: build.query({
      query: (id) => ({ url: "/donations/" + encodeURIComponent(id), responseKey: "donation" }),
      providesTags: ["Donations"],
      keepUnusedDataFor: 0,
    }),
    browseDonations: resource(build, "/donations/browse", ["Donations"]),
    myRequests: resource(build, "/pickup-requests/my", ["Requests"]),
    donorRequests: resource(build, "/pickup-requests/donor", ["Requests"]),
    requesterDashboard: resource(build, "/pickup-requests/dashboard", ["Requests", "Distributions"]),
    receivedDonations: resource(build, "/distributions/received", ["Distributions"]),
    distributionHistory: resource(build, "/distributions/history", ["Distributions"]),
    pickupDistributionHistory: build.query({
      query: (id) => ({ url: "/distributions/" + id + "/history" }),
      providesTags: ["Distributions"],
    }),
  }),
});

export const {
  useMyDonationsQuery,
  useDonationDetailsQuery,
  useBrowseDonationsQuery,
  useMyRequestsQuery,
  useDonorRequestsQuery,
  useRequesterDashboardQuery,
  useReceivedDonationsQuery,
  useDistributionHistoryQuery,
  usePickupDistributionHistoryQuery,
} = donationsApi;
