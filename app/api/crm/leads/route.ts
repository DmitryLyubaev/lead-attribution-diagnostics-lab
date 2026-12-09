import { createLead, parseLeadInput } from "../../../../lib/leads";

export async function POST(request: Request) {
  const input = parseLeadInput(await request.json().catch(() => null));
  if (!input) {
    return Response.json({ error: "Use a valid synthetic lead reference and choose a tracking option." }, { status: 400 });
  }
  const { id } = await createLead(input);
  return Response.json({ id }, { status: 201, headers: { Location: `/api/crm/leads/${id}` } });
}
