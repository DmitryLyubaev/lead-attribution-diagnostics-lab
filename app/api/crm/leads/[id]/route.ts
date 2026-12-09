import { findLead } from "../../../../../lib/leads";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await findLead(id);
  if (!lead) return Response.json({ error: "Lead not found." }, { status: 404 });
  return Response.json(lead, { headers: { "Cache-Control": "no-store" } });
}
