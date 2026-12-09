const query = new URLSearchParams({ campaign_id: "DEMO+Launch/26" }).toString();

export default function Home() {
  return (
    <main className="shell">
      <h1>Lead attribution diagnostics lab</h1>
      <p className="intro">Follow a synthetic campaign click through a redirect, a consent choice and a lead stored in the local CRM.</p>
      <div className="fixtures">
        <section className="fixture">
          <h2>Before the fix</h2>
          <p>The redirect drops the campaign ID before the form loads.</p>
          <a className="secondary" href={`/campaign/before?${query}`}>Start before fix</a>
        </section>
        <section className="fixture">
          <h2>After the fix</h2>
          <p>The redirect carries the campaign ID to the form. You choose whether to send it.</p>
          <a className="primary" href={`/campaign/after?${query}`}>Start after fix</a>
        </section>
      </div>
    </main>
  );
}
