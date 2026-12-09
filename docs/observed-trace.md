# Observed HTTP trace

The source commit `0b4fd30004c34f78b521768dc86071ed6683f774` was tested on 2026-12-09 in a fresh Windows checkout using Node.js 24.14.0, npm 11.18.0, Playwright 1.65.2 and Chromium 159.0.8154.6.

- `npm ci` and `npx playwright install chromium` completed successfully.
- `npm run build` compiled the Next.js app and passed TypeScript checking.
- `npm test` and `npm run diagnose` each passed all three Chromium scenarios. Each starts in a fresh browser context, checks that either consent choice must be made, verifies one new persisted lead and reads it back by ID through the browser.

The trace records the browser's redirect and CRM responses against `127.0.0.1:3467`. The diagnostic substitutes `<lead-id>` for generated record IDs and omits lead references from its output.

## Captured requests

```text
[before / accepted]
GET /campaign/before?campaign_id=DEMO%2BLaunch%2F26 -> 307 Location: /request-demo
GET /request-demo -> 200
POST /api/crm/leads -> 201 (1 request, 1 stored lead, consent=accepted, campaign_id=absent)
GET /api/crm/leads/<lead-id> -> 200 (sourceCampaignId=null)
First losing hop is the campaign redirect. The incoming GET has campaign_id and the 307 Location drops it.

[after / accepted]
GET /campaign/after?campaign_id=DEMO%2BLaunch%2F26 -> 307 Location: /request-demo?campaign_id=DEMO%2BLaunch%2F26
GET /request-demo?campaign_id=DEMO%2BLaunch%2F26 -> 200
POST /api/crm/leads -> 201 (1 request, 1 stored lead, consent=accepted, campaign_id="DEMO+Launch/26")
GET /api/crm/leads/<lead-id> -> 200 (sourceCampaignId="DEMO+Launch/26")
Preserved through CRM as "DEMO+Launch/26".

[after / declined]
GET /campaign/after?campaign_id=DEMO%2BLaunch%2F26 -> 307 Location: /request-demo?campaign_id=DEMO%2BLaunch%2F26
GET /request-demo?campaign_id=DEMO%2BLaunch%2F26 -> 200
POST /api/crm/leads -> 201 (1 request, 1 stored lead, consent=declined, campaign_id=absent)
GET /api/crm/leads/<lead-id> -> 200 (sourceCampaignId=null)
Consent declined. The form omits campaign_id and the CRM stores no attribution.
```
