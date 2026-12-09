import { LeadForm } from "./lead-form";

export default async function RequestDemo({
  searchParams,
}: {
  searchParams: Promise<{ campaign_id?: string | string[] }>;
}) {
  const { campaign_id: candidate } = await searchParams;
  const campaignId = typeof candidate === "string" && candidate ? candidate : null;

  return (
    <main className="shell form-shell">
      <a className="back-link" href="/">Back to the lab</a>
      <h1>Request a demo</h1>
      <p className="intro">Create a synthetic lead and choose whether to send campaign attribution to the local CRM.</p>
      <dl className="campaign-readout">
        <dt>Campaign ID after redirect</dt>
        <dd>{campaignId ? <code>{campaignId}</code> : "Absent"}</dd>
      </dl>
      <LeadForm campaignId={campaignId} />
    </main>
  );
}
