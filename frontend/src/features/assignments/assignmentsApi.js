import { donationsApi } from "../donations/donationsApi.js";

function invalidateAssignments(result, error) {
  return result || error?.status === 409 ? ["Assignments"] : [];
}

const assignmentsApi = donationsApi.enhanceEndpoints({ addTagTypes: ["Assignments", "Roster", "Invitations"] }).injectEndpoints({
  endpoints: (build) => ({
    volunteerRoster: build.query({
      query: () => ({ url: "/assignments/roster" }),
      providesTags: ["Roster"],
    }),
    volunteerInvitations: build.query({
      query: () => ({ url: "/assignments/invitations" }),
      providesTags: ["Invitations"],
    }),
    createVolunteerInvitation: build.mutation({
      query: (email) => ({ url: "/assignments/invitations", method: "post", data: { email } }),
      invalidatesTags: ["Invitations"],
    }),
    revokeVolunteerInvitation: build.mutation({
      query: (id) => ({ url: "/assignments/invitations/" + id, method: "delete" }),
      invalidatesTags: ["Invitations"],
    }),
    acceptVolunteerInvitation: build.mutation({
      query: (code) => ({ url: "/assignments/invitations/accept", method: "post", data: { code } }),
      invalidatesTags: ["Invitations", "Roster"],
    }),
    pickupAssignment: build.query({
      query: (pickupId) => ({ url: "/pickup-requests/" + pickupId + "/assignment" }),
      providesTags: ["Assignments"],
    }),
    assignVolunteer: build.mutation({
      query: ({ pickupId, ...details }) => ({
        url: "/pickup-requests/" + pickupId + "/assignment",
        method: "put",
        data: details,
      }),
      invalidatesTags: invalidateAssignments,
    }),
    myAssignments: build.query({
      query: (page) => ({ url: "/assignments/my", params: { page } }),
      providesTags: ["Assignments"],
    }),
    respondToAssignment: build.mutation({
      query: ({ id, status }) => ({
        url: "/assignments/" + id + "/status",
        method: "patch",
        data: { status },
      }),
      invalidatesTags: invalidateAssignments,
    }),
  }),
});

export const {
  useVolunteerRosterQuery,
  useVolunteerInvitationsQuery,
  useCreateVolunteerInvitationMutation,
  useRevokeVolunteerInvitationMutation,
  useAcceptVolunteerInvitationMutation,
  usePickupAssignmentQuery,
  useAssignVolunteerMutation,
  useMyAssignmentsQuery,
  useRespondToAssignmentMutation,
} = assignmentsApi;
