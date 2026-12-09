export async function GET(request: Request, { params }: { params: Promise<{ fixture: string }> }) {
  const { fixture } = await params;
  if (fixture !== "before" && fixture !== "after") {
    return new Response("Unknown campaign fixture", { status: 404 });
  }

  const incoming = new URL(request.url);
  const destination = new URL("/request-demo", incoming.origin);
  if (fixture === "after") {
    const campaignId = incoming.searchParams.get("campaign_id");
    if (campaignId) destination.searchParams.set("campaign_id", campaignId);
  }

  return new Response(null, {
    status: 307,
    headers: {
      Location: `${destination.pathname}${destination.search}`,
      "Cache-Control": "no-store",
    },
  });
}
