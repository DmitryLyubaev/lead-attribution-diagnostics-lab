import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

type LeadInput = {
  reference: string;
  consent: "accepted" | "declined";
  sourceCampaignId: string | null;
};

type Lead = LeadInput & { id: string };

const leadIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const dataDir = join(process.cwd(), ".lab-data", process.env.LAB_TEST_STORE === "1" ? "test" : "leads");

export function parseLeadInput(value: unknown): LeadInput | null {
  if (typeof value !== "object" || value === null) return null;
  const { reference, consent, campaign_id: campaignId } = value as Record<string, unknown>;
  if (typeof reference !== "string" || !/^demo-[a-z0-9-]{1,47}$/.test(reference)) return null;
  if (consent !== "accepted" && consent !== "declined") return null;
  if (consent === "declined" || campaignId === undefined) {
    return { reference, consent, sourceCampaignId: null };
  }
  if (typeof campaignId !== "string" || !campaignId || campaignId.length > 120) return null;
  return { reference, consent, sourceCampaignId: campaignId };
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const lead = { id: randomUUID(), ...input };
  await mkdir(dataDir, { recursive: true });
  const temporaryPath = join(dataDir, `.${lead.id}.tmp`);
  try {
    await writeFile(temporaryPath, `${JSON.stringify(lead)}\n`, { flag: "wx" });
    await rename(temporaryPath, join(dataDir, `${lead.id}.json`));
  } catch (error) {
    await rm(temporaryPath, { force: true }).catch(() => undefined);
    throw error;
  }
  return lead;
}

export async function findLead(id: string): Promise<Lead | null> {
  if (!leadIdPattern.test(id)) return null;
  try {
    const data = await readFile(join(dataDir, `${id}.json`), "utf8");
    return JSON.parse(data) as Lead;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
