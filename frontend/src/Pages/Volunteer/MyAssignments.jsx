import { useState } from "react";
import { Building2, CalendarDays, ClipboardList, Flag, MapPin, Phone, RefreshCw } from "lucide-react";
import Pagination from "../../Components/Common/Pagination";
import Loader from "../../Components/Common/Loader";
import { assignmentLabels } from "../../features/assignments/assignmentLabels";
import { useMyAssignmentsQuery, useRespondToAssignmentMutation } from "../../features/assignments/assignmentsApi";

const dateFormatter = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

const statusStyles = {
  ASSIGNED: "bg-amber-50 text-amber-800",
  ACCEPTED: "bg-green-100 text-green-800",
  DECLINED: "bg-gray-100 text-gray-700",
  REASSIGNED: "bg-gray-100 text-gray-700",
};

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date);
}

function AssignmentCard({ assignment }) {
  const { id, status, ngo, pickup, donation, dropoff_address: dropoffAddress, handoff_instructions: instructions } = assignment;
  const [respond, { isLoading, error }] = useRespondToAssignmentMutation();
  const canRespond = status === "ASSIGNED" && pickup?.status === "APPROVED";
  const isActive = ["ASSIGNED", "ACCEPTED"].includes(status);
  const showRoute = isActive && ["APPROVED", "COMPLETED"].includes(pickup?.status);
  const pickupWindow = [formatDate(donation?.pickup_start_time), formatDate(donation?.pickup_end_time)]
    .filter(Boolean)
    .join(" – ");
  const pickupAddress = [donation?.pickup_address, donation?.city].filter(Boolean).join(", ");
  const phone = ngo?.phone;
  const dialNumber = phone?.replace(/[\s().-]/g, "") || "";
  const officeAddress = ngo?.office_address;
  const showOfficeAddress = officeAddress && officeAddress.toLowerCase() !== dropoffAddress?.trim().toLowerCase();

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">{donation?.title || "Food pickup"}</h2>
          <p className="mt-1 text-sm text-gray-600">Assigned by {ngo?.name || "your NGO"}</p>
        </div>
        <span className={"rounded-full px-3 py-1 text-xs font-semibold " + statusStyles[status]}>
          {assignmentLabels[status] || status}
        </span>
      </div>
      <div className="mt-4 space-y-2 text-sm text-gray-700">
        {pickupWindow && <p className="flex items-start gap-2"><CalendarDays size={17} aria-hidden="true" /> {pickupWindow}</p>}
        {pickup?.quantity != null && <p>Quantity to collect: {pickup.quantity} {donation?.unit}</p>}
        {!showRoute && donation?.city && <p>Pickup city: {donation.city}</p>}
        {isActive && pickup?.status !== "APPROVED" && (
          <p className="font-semibold">
            {pickup?.status === "COMPLETED" ? "Pickup completed." : "This pickup is no longer open."}
          </p>
        )}
      </div>
      {showRoute && (
        <dl className="mt-4 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-gray-50 text-sm">
          <div className="p-3">
            <dt className="flex items-center gap-2 font-semibold text-gray-900">
              <MapPin size={17} className="text-green-700" aria-hidden="true" /> Pickup address
            </dt>
            <dd className="mt-1 whitespace-pre-line wrap-anywhere text-gray-700">
              {pickupAddress || "Ask the NGO for the pickup address."}
            </dd>
          </div>
          <div className="p-3">
            <dt className="flex items-center gap-2 font-semibold text-gray-900">
              <Flag size={17} className="text-green-700" aria-hidden="true" /> Drop-off address
            </dt>
            <dd className="mt-1 whitespace-pre-line wrap-anywhere text-gray-700">
              {dropoffAddress || "Ask the NGO for the drop-off address."}
            </dd>
          </div>
          {instructions && (
            <div className="p-3">
              <dt className="font-semibold text-gray-900">Handoff instructions</dt>
              <dd className="mt-1 whitespace-pre-line wrap-anywhere text-gray-700">{instructions}</dd>
            </div>
          )}
          {(ngo?.representative_name || phone) && (
            <div className="p-3">
              <dt className="flex items-center gap-2 font-semibold text-gray-900">
                <Phone size={17} className="text-green-700" aria-hidden="true" /> NGO contact
              </dt>
              {ngo.representative_name && <dd className="mt-1 wrap-anywhere text-gray-700">{ngo.representative_name}</dd>}
              {phone && (
                <dd className="mt-1 text-gray-700">
                  {/^\+?\d+$/.test(dialNumber)
                    ? <a className="font-semibold text-green-700 underline underline-offset-2" href={"tel:" + dialNumber}>{phone}</a>
                    : phone}
                </dd>
              )}
            </div>
          )}
          {showOfficeAddress && (
            <div className="p-3">
              <dt className="flex items-center gap-2 font-semibold text-gray-900">
                <Building2 size={17} className="text-green-700" aria-hidden="true" /> NGO office address
              </dt>
              <dd className="mt-1 whitespace-pre-line wrap-anywhere text-gray-700">{officeAddress}</dd>
            </div>
          )}
        </dl>
      )}
      {canRespond && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="kb-button kb-button-primary" disabled={isLoading}
            onClick={() => respond({ id, status: "ACCEPTED" })}>Accept</button>
          <button type="button" className="kb-button" disabled={isLoading}
            onClick={() => respond({ id, status: "DECLINED" })}>Decline</button>
        </div>
      )}
      {isLoading && <p role="status" className="mt-2 text-sm text-gray-600">Saving response…</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error.data?.message || "Unable to save your response."}</p>}
    </article>
  );
}

export default function MyAssignments() {
  const [page, setPage] = useState(1);
  const query = useMyAssignmentsQuery(page, { pollingInterval: 30_000 });
  const data = query.currentData;
  const assignments = data?.assignments || [];

  return (
    <div className="space-y-6">
      <header className="kb-dashboard-banner">
        <div>
          <h1>My Assignments</h1>
          <p>Review pickup jobs from your NGOs and accept or decline them.</p>
        </div>
        <button type="button" className="kb-button" onClick={query.refetch} disabled={query.isFetching}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </header>

      {query.isError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {query.error.data?.message || "Unable to load your assignments. Try refreshing the page."}
        </p>
      )}
      {!data && query.isFetching && <Loader text="Loading assignments…" />}
      {data && (
        <>
          {assignments.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {assignments.map((assignment) => <AssignmentCard key={assignment.id} assignment={assignment} />)}
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
              <ClipboardList size={28} className="mx-auto mb-3 text-green-700" aria-hidden="true" />
              <h2 className="font-bold">{page === 1 ? "No assignments yet" : "No assignments on this page"}</h2>
              {page === 1 && <p className="mt-1 text-sm text-gray-600">Assigned pickups will appear here.</p>}
            </div>
          )}
          <Pagination page={page} totalPages={data.pagination.totalPages} onPage={setPage} loading={query.isFetching} />
        </>
      )}
    </div>
  );
}
