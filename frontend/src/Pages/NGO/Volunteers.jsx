import { useState } from "react";
import { Check, Copy, UsersRound } from "lucide-react";
import {
  useCreateVolunteerInvitationMutation,
  useRevokeVolunteerInvitationMutation,
  useVolunteerInvitationsQuery,
  useVolunteerRosterQuery,
} from "../../features/assignments/assignmentsApi";

const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function InvitationRow({ invitation, onRevoked }) {
  const [revoke, { isLoading, error }] = useRevokeVolunteerInvitationMutation();
  const { status } = invitation;

  async function handleRevoke() {
    const result = await revoke(invitation.id);
    if (result.data) onRevoked(invitation.id);
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 py-3">
      <div className="min-w-0">
        <p className="break-all text-sm font-semibold">{invitation.email}</p>
        <p className="text-xs text-gray-600">
          {status}{status === "Pending" && " · Expires " + formatDate.format(new Date(invitation.expires_at))}
        </p>
        {error && <p role="alert" className="mt-1 text-sm text-red-700">{error.data?.message || "Unable to revoke the invitation."}</p>}
      </div>
      {status === "Pending" && (
        <button type="button" className="kb-button" disabled={isLoading} onClick={handleRevoke}>
          {isLoading ? "Revoking…" : "Revoke"}
        </button>
      )}
    </li>
  );
}

export default function Volunteers() {
  const [email, setEmail] = useState("");
  const [generatedInvite, setGeneratedInvite] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const roster = useVolunteerRosterQuery(undefined, { pollingInterval: 30_000 });
  const invitations = useVolunteerInvitationsQuery(undefined, { pollingInterval: 30_000 });
  const [create, { isLoading: creating, error }] = useCreateVolunteerInvitationMutation();

  const volunteers = roster.currentData?.volunteers ?? [];
  const recentInvites = invitations.currentData?.invitations ?? [];

  async function handleSubmit(event) {
    event.preventDefault();
    if (creating) return;
    const result = await create(email.trim());
    if (!result.data) return;

    const { id, code, email: invitedEmail } = result.data;
    const link = new URL("/volunteer/join", window.location.origin);
    link.hash = new URLSearchParams({ invite: code }).toString();
    setGeneratedInvite({ id, email: invitedEmail, link: link.href });
    setEmail("");
    setCopied(false);
    setCopyError("");
  }

  async function copyLink() {
    if (!generatedInvite) return;
    try {
      await navigator.clipboard.writeText(generatedInvite.link);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopyError("Select and copy the link from the field.");
    }
  }

  return (
    <div className="space-y-6">
      <header className="kb-dashboard-banner">
        <div>
          <h1>Volunteers</h1>
          <p>Invite people to your NGO’s roster so you can assign them to pickups.</p>
        </div>
      </header>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold">Invite a volunteer</h2>
        <p className="mt-1 text-sm text-gray-600">Create a link for their email address. It expires in 7 days.</p>
        <form className="mt-4" onSubmit={handleSubmit}>
          <label className="mb-1.5 block text-sm font-semibold" htmlFor="volunteer-email">Volunteer email</label>
          <div className="flex flex-wrap gap-2">
            <input id="volunteer-email" type="email" autoComplete="off" required maxLength={254}
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
              placeholder="volunteer@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
            <button type="submit" className="kb-button kb-button-primary" disabled={creating}>
              {creating ? "Creating…" : "Create invitation"}
            </button>
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-red-700">{error.data?.message || "Unable to create an invitation."}</p>}
        </form>

        {generatedInvite && (
          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
            <label htmlFor="volunteer-invite-link" className="mb-2 block text-sm font-semibold">
              Invite link for {generatedInvite.email}
            </label>
            <div className="flex flex-wrap gap-2">
              <input id="volunteer-invite-link" className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                value={generatedInvite.link} readOnly onFocus={(event) => event.target.select()} />
              <button type="button" className="kb-button" onClick={copyLink}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied ? "Copied" : "Copy invite link"}
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-600">Share this link with the volunteer. Copy it before leaving this page.</p>
            {copyError && <p role="alert" className="text-sm text-gray-700">{copyError}</p>}
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold"><UsersRound size={19} aria-hidden="true" /> Volunteer roster</h2>
          {roster.isLoading && <p role="status" className="mt-3 text-sm text-gray-600">Loading volunteers…</p>}
          {roster.isError && <p role="alert" className="mt-3 text-sm text-red-700">Unable to load the roster.</p>}
          {roster.currentData && (volunteers.length ? (
            <ul className="mt-3">
              {volunteers.map((volunteer) => <li key={volunteer.id} className="border-t border-gray-100 py-3 text-sm">{volunteer.name}</li>)}
            </ul>
          ) : <p className="mt-3 text-sm text-gray-600">Volunteers appear here after accepting your invitation.</p>)}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold">Recent invitations</h2>
          {invitations.isLoading && <p role="status" className="mt-3 text-sm text-gray-600">Loading invitations…</p>}
          {invitations.isError && <p role="alert" className="mt-3 text-sm text-red-700">Unable to load invitations.</p>}
          {invitations.currentData && (recentInvites.length ? (
            <ul className="mt-3">
              {recentInvites.map((invitation) => (
                <InvitationRow key={invitation.id} invitation={invitation}
                  onRevoked={(id) => setGeneratedInvite((current) => current?.id === id ? null : current)} />
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-gray-600">No invitations yet.</p>)}
        </section>
      </div>
    </div>
  );
}
