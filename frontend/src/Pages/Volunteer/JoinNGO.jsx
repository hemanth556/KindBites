import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAcceptVolunteerInvitationMutation } from "../../features/assignments/assignmentsApi";

function JoinForm({ initialCode }) {
  const [code, setCode] = useState(initialCode);
  const [accept, { isLoading, error }] = useAcceptVolunteerInvitationMutation();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    if (isLoading || !code.trim()) return;

    const result = await accept(code.trim());
    if (result.data) {
      toast.success("You joined " + result.data.ngoName + "’s volunteer roster.");
      navigate("/volunteer/assignments", { replace: true });
    }
  }

  return (
    <form className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6" onSubmit={handleSubmit}>
      <label htmlFor="ngo-invite-code" className="mb-1.5 block text-sm font-semibold">Invitation code</label>
      <input id="ngo-invite-code" value={code} onChange={(event) => setCode(event.target.value)}
        type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={64} required
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm" />
      <p className="mt-2 text-sm text-gray-600">Use the email address the NGO invited.</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error.data?.message || "Unable to accept the invitation."}</p>}
      <button type="submit" className="kb-button kb-button-primary mt-4" disabled={isLoading || !code.trim()}>
        {isLoading ? "Joining…" : "Accept invitation"}
      </button>
    </form>
  );
}

export default function JoinNGO() {
  const { hash } = useLocation();
  const code = new URLSearchParams(hash.slice(1)).get("invite") || "";

  return (
    <div className="max-w-2xl space-y-6">
      <header className="kb-dashboard-banner">
        <div>
          <h1>Join an NGO</h1>
          <p>Accept an invitation to join the NGO’s roster and receive pickup assignments.</p>
        </div>
      </header>
      <JoinForm key={hash} initialCode={code} />
    </div>
  );
}
