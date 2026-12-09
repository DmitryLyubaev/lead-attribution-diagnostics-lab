import { expect, test, type Response } from "@playwright/test";
import { readdir } from "node:fs/promises";

const campaignId = "DEMO+Launch/26";
const campaignQuery = "?campaign_id=DEMO%2BLaunch%2F26";
const crmPath = "/api/crm/leads";

const cases = [
  { name: "before / accepted", fixture: "before", consent: "accepted", destination: "/request-demo", expected: null },
  { name: "after / accepted", fixture: "after", consent: "accepted", destination: `/request-demo${campaignQuery}`, expected: campaignId },
  { name: "after / declined", fixture: "after", consent: "declined", destination: `/request-demo${campaignQuery}`, expected: null },
] as const;

for (const scenario of cases) {
  test(scenario.name, async ({ page, context }) => {
    expect(await context.cookies()).toEqual([]);
    const storedBefore = await storedLeadFiles();
    const observed: Response[] = [];
    page.on("response", (response) => {
      const { pathname } = new URL(response.url());
      if (pathname.startsWith("/campaign/") || pathname === "/request-demo" || pathname.startsWith(crmPath)) {
        observed.push(response);
      }
    });

    await page.goto("/");
    await page.getByRole("link", { name: scenario.fixture === "before" ? "Start before fix" : "Start after fix" }).click();
    await expect(page.getByRole("heading", { name: "Request a demo" })).toBeVisible();

    const accepted = page.getByRole("radio", { name: "Send campaign attribution" });
    const declined = page.getByRole("radio", { name: "Skip campaign attribution" });
    await expect(accepted).not.toBeChecked();
    await expect(declined).not.toBeChecked();
    const reference = `demo-${scenario.fixture}-${scenario.consent}`;
    await page.getByLabel("Synthetic lead reference").fill(reference);
    const submit = page.getByRole("button", { name: "Create demo lead" });
    await submit.click();
    expect(await accepted.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
    await (scenario.consent === "accepted" ? accepted : declined).check();
    await submit.click();
    await expect(page.getByRole("status")).toHaveText("Lead stored in the local CRM.");

    const createResponses = observed.filter((response) => response.request().method() === "POST");
    expect(createResponses).toHaveLength(1);
    const [created] = createResponses;
    expect(new URL(created.url()).pathname).toBe(crmPath);
    expect(created.status()).toBe(201);
    const body = created.request().postDataJSON();
    expect(body).toEqual({
      reference,
      consent: scenario.consent,
      ...(scenario.expected === null ? {} : { campaign_id: scenario.expected }),
    });
    const { id } = await created.json();
    expect(id).toMatch(/^[a-f0-9-]{36}$/);
    expect(created.headers().location).toBe(`${crmPath}/${id}`);
    await expect(page.getByText(id, { exact: true })).toBeVisible();

    const readBack = await page.evaluate(async (path) => {
      const response = await fetch(path, { cache: "no-store" });
      return { status: response.status, lead: await response.json() };
    }, `${crmPath}/${id}`);
    expect(readBack).toEqual({
      status: 200,
      lead: { id, reference, consent: scenario.consent, sourceCampaignId: scenario.expected },
    });
    expect((await storedLeadFiles()).filter((file) => !storedBefore.includes(file))).toEqual([`${id}.json`]);

    const [redirect, landing, post, read] = observed;
    expect(observed).toHaveLength(4);
    expect(redirect.request().method()).toBe("GET");
    expect(redirect.status()).toBe(307);
    expect(pathAndSearch(redirect)).toBe(`/campaign/${scenario.fixture}${campaignQuery}`);
    expect(redirect.headers().location).toBe(scenario.destination);
    expect(pathAndSearch(landing)).toBe(scenario.destination);
    expect(landing.status()).toBe(200);
    expect(landing.request().redirectedFrom()).toBe(redirect.request());
    expect(post).toBe(created);
    expect(read.request().method()).toBe("GET");
    expect(pathAndSearch(read)).toBe(`${crmPath}/${id}`);

    const redirectDropsCampaign = new URL(redirect.url()).searchParams.has("campaign_id") &&
      !new URL(landing.url()).searchParams.has("campaign_id");
    let outcome = `Preserved through CRM as ${JSON.stringify(readBack.lead.sourceCampaignId)}.`;
    if (redirectDropsCampaign) {
      outcome = "First losing hop is the campaign redirect. The incoming GET has campaign_id and the 307 Location drops it.";
    } else if (body.consent === "declined") {
      outcome = "Consent declined. The form omits campaign_id and the CRM stores no attribution.";
    }

    console.log([
      `[${scenario.name}]`,
      `GET ${pathAndSearch(redirect)} -> ${redirect.status()} Location: ${redirect.headers().location}`,
      `GET ${pathAndSearch(landing)} -> ${landing.status()}`,
      `POST ${crmPath} -> ${post.status()} (1 request, 1 stored lead, consent=${body.consent}, campaign_id=${JSON.stringify(body.campaign_id) ?? "absent"})`,
      `GET ${crmPath}/<lead-id> -> ${read.status()} (sourceCampaignId=${JSON.stringify(readBack.lead.sourceCampaignId)})`,
      outcome,
    ].join("\n"));
  });
}

function pathAndSearch(response: Response): string {
  const { pathname, search } = new URL(response.url());
  return `${pathname}${search}`;
}

async function storedLeadFiles(): Promise<string[]> {
  try {
    const files = await readdir(".lab-data/test");
    return files.filter((file) => file.endsWith(".json"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
