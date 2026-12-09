"use client";

import { useState, type FormEvent } from "react";

export function LeadForm({ campaignId }: { campaignId: string | null }) {
  const [pending, setPending] = useState(false);
  const [leadId, setLeadId] = useState<string>();
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || leadId) return;

    const data = new FormData(event.currentTarget);
    const consent = data.get("consent");
    const payload = {
      reference: data.get("reference"),
      consent,
      ...(consent === "accepted" && campaignId ? { campaign_id: campaignId } : {}),
    };

    setPending(true);
    setError(undefined);
    try {
      const response = await fetch("/api/crm/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const { error: message } = await response.json();
        setError(message ?? "The local CRM could not create the lead.");
        return;
      }
      const { id } = await response.json();
      setLeadId(id);
    } catch {
      setError("The local CRM could not create the lead.");
    } finally {
      setPending(false);
    }
  }

  if (leadId) {
    return (
      <section className="confirmation">
        <p role="status">Lead stored in the local CRM.</p>
        <dl>
          <dt>Lead ID</dt>
          <dd><code>{leadId}</code></dd>
        </dl>
        <a href={`/api/crm/leads/${leadId}`} target="_blank" rel="noreferrer">View stored CRM record</a>
      </section>
    );
  }

  return (
    <form className="lead-form" onSubmit={submit}>
      <label htmlFor="reference">Synthetic lead reference</label>
      <input
        id="reference"
        name="reference"
        type="text"
        defaultValue="demo-visitor"
        pattern="demo-[a-z0-9\-]{1,47}"
        maxLength={52}
        autoComplete="off"
        spellCheck={false}
        aria-describedby="reference-hint"
        required
      />
      <p id="reference-hint" className="hint">Start with <code>demo-</code> and use lowercase letters, numbers or hyphens.</p>
      <fieldset>
        <legend>Campaign tracking consent</legend>
        <label className="choice"><input name="consent" type="radio" value="accepted" required /> Send campaign attribution</label>
        <label className="choice"><input name="consent" type="radio" value="declined" required /> Skip campaign attribution</label>
      </fieldset>
      <button type="submit" className="primary" disabled={pending}>{pending ? "Creating lead…" : "Create demo lead"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
