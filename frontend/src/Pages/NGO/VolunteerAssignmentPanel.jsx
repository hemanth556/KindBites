import { Link } from "react-router-dom";
import { useId, useState } from "react";
import { useSelector } from "react-redux";
import { UserRoundPlus } from "lucide-react";
import toast from "react-hot-toast";
import {
  useAssignVolunteerMutation,
  usePickupAssignmentQuery,
  useVolunteerRosterQuery,
} from "../../features/assignments/assignmentsApi";
import { assignmentLabels } from "../../features/assignments/assignmentLabels";

export default function VolunteerAssignmentPanel({ pickupId }) {
  const selectId = useId();
  const dropoffId = useId();
  const instructionsId = useId();
  const [draft, setDraft] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const profile = useSelector((state) => state.auth.user?.profile);
  const pickup = usePickupAssignmentQuery(pickupId, { pollingInterval: 30_000 });
  const data = pickup.currentData;
  const canAssign = data?.pickupStatus === "APPROVED";
  const roster = useVolunteerRosterQuery(undefined, { skip: !canAssign, pollingInterval: 30_000 });
  const [assign, { isLoading: saving }] = useAssignVolunteerMutation();

  const assignment = data?.assignment;
  const hasActiveAssignment = ["ASSIGNED", "ACCEPTED"].includes(assignment?.status);
  const canEdit = hasActiveAssignment && (canAssign || data.pickupStatus === "COMPLETED");
  const currentVolunteerId = hasActiveAssignment ? assignment.volunteer_id : "";
  const volunteers = roster.currentData?.volunteers || [];
  const canChoose = canAssign && !roster.isError && volunteers.length > 0;
  const profileAddress = profile?.address?.trim()
    ? [profile.address, profile.city, profile.state, profile.pincode].filter(Boolean).join(", ")
    : "";
  const saved = {
    expectedAssignmentId: assignment?.id ?? null,
    expectedLocationVersion: assignment?.location_version ?? 0,
    volunteerId: currentVolunteerId,
    dropoffAddress: assignment?.dropoff_address ?? profileAddress,
    handoffInstructions: assignment?.handoff_instructions ?? "",
  };
  const details = draft ?? saved;
  const stale = details.expectedAssignmentId !== saved.expectedAssignmentId ||
    details.expectedLocationVersion !== saved.expectedLocationVersion ||
    (!canAssign && details.volunteerId !== currentVolunteerId);
  const editing = canEdit && details.volunteerId === currentVolunteerId;
  const canSubmit = editing || (canChoose && volunteers.some(({ id }) => id === details.volunteerId));
  const buttonLabel = editing ? "Save drop-off details" : hasActiveAssignment ? "Reassign volunteer" : "Assign volunteer";

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...(previous ?? saved), [name]: value }));
    setSubmitError("");
  }

  function resetDraft() {
    setDraft(null);
    setSubmitError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit || !details.dropoffAddress.trim() || stale || saving || pickup.isFetching) return;

    setSubmitError("");
    try {
      await assign({ pickupId, ...details }).unwrap();
      resetDraft();
      toast.success(editing ? "Drop-off details saved." : "Volunteer assigned.");
    } catch (error) {
      setSubmitError(error.data?.message || "Unable to assign a volunteer. Please try again.");
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
      <h3 className="flex items-center gap-2 text-base font-bold">
        <UserRoundPlus size={19} className="text-green-700" aria-hidden="true" />
        Volunteer assignment
      </h3>

      {pickup.isLoading && <p role="status" className="mt-2 text-sm text-gray-600">Loading assignment…</p>}
      {pickup.isError && (
        <div className="mt-2 text-sm">
          <p role="alert" className="text-red-700">{pickup.error.data?.message || "Unable to load this pickup’s assignment."}</p>
          <button type="button" className="mt-2 font-semibold text-green-700 underline" onClick={pickup.refetch}>Try again</button>
        </div>
      )}
      {data && (
        <p className="mt-2 text-sm text-gray-600">
          {assignment
            ? <><strong className="text-gray-900">{assignment.volunteer?.name || "Volunteer"}</strong> · {assignmentLabels[assignment.status]}</>
            : "No volunteer assigned. Your NGO can collect this pickup itself."}
        </p>
      )}

      {canAssign && roster.isLoading && <p role="status" className="mt-2 text-sm text-gray-600">Loading volunteers…</p>}
      {canAssign && roster.isError && (
        <div className="mt-2 text-sm">
          <p role="alert" className="text-red-700">{roster.error.data?.message || "Unable to load your volunteer roster."}</p>
          <button type="button" className="mt-2 font-semibold text-green-700 underline" onClick={roster.refetch}>Try again</button>
        </div>
      )}
      {canAssign && roster.currentData && !roster.isError && volunteers.length === 0 && (
        <p className="mt-3 text-sm text-gray-600">
          <Link className="font-semibold text-green-700 underline" to="/ngo/volunteers">Invite a volunteer</Link>
          {" "}to add them to your roster.
        </p>
      )}
      {(canEdit || canChoose) && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {canChoose && (
            <label htmlFor={selectId} className="block text-sm font-semibold">
              Choose a volunteer
              <select
                id={selectId}
                name="volunteerId"
                value={details.volunteerId}
                onChange={updateDraft}
                disabled={saving || stale}
                required
                className="mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-normal"
              >
                {!hasActiveAssignment && <option value="">Select a volunteer</option>}
                {hasActiveAssignment && !volunteers.some(({ id }) => id === currentVolunteerId) && (
                  <option value={currentVolunteerId}>{assignment.volunteer?.name || "Current volunteer"}</option>
                )}
                {volunteers.map((volunteer) => (
                  <option key={volunteer.id} value={volunteer.id}>{volunteer.name}</option>
                ))}
              </select>
            </label>
          )}
          <label htmlFor={dropoffId} className="block text-sm font-semibold">
            Drop-off address
            <textarea
              id={dropoffId}
              name="dropoffAddress"
              value={details.dropoffAddress}
              onChange={updateDraft}
              disabled={saving || stale}
              rows={2}
              maxLength={500}
              required
              placeholder="Street address, city and PIN code"
              className="mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <label htmlFor={instructionsId} className="block text-sm font-semibold">
            Handoff instructions <span className="font-normal text-gray-500">(optional)</span>
            <textarea
              id={instructionsId}
              name="handoffInstructions"
              value={details.handoffInstructions}
              onChange={updateDraft}
              disabled={saving || stale}
              rows={2}
              maxLength={500}
              placeholder="Entrance or handoff contact"
              className="mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <button
            type="submit"
            className="kb-button kb-button-primary"
            disabled={!canSubmit || !details.dropoffAddress.trim() || stale || saving || pickup.isFetching}
          >
            {saving ? "Saving…" : buttonLabel}
          </button>
        </form>
      )}
      {stale ? (
        <div className="mt-2 text-sm">
          <p role="alert" className="text-red-700">This assignment changed while you were editing.</p>
          <button type="button" className="mt-2 font-semibold text-green-700 underline" onClick={resetDraft}>
            Load current assignment
          </button>
        </div>
      ) : submitError && <p role="alert" className="mt-2 text-sm text-red-700">{submitError}</p>}
    </section>
  );
}
