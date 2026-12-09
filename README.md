# Lead attribution diagnostics lab

A synthetic lead request reproduces a campaign redirect that drops `campaign_id`. Use the fixed entry link to see the same lead form preserve the exact ID through to a local simulated CRM. Choose either tracking option on the form. The lab runs on loopback and stores synthetic records locally.

## Run on Windows from a clean checkout

Use Node.js 24 and npm. In PowerShell, from the repository root:

```powershell
$env:NEXT_TELEMETRY_DISABLED = '1'
npm ci
npx playwright install chromium
npm run diagnose
```

The diagnostic starts and stops its own server on `127.0.0.1:3467`, runs three isolated Chromium journeys and prints the sanitized HTTP evidence for each. Run `npm test` for the same assertions without the trace output. Run `npm run build` to compile the app and check its TypeScript types. The browser install is needed once per Playwright browser revision.

For an interactive run, use `npm run dev` and open [the local lab](http://127.0.0.1:3467). Stop that server with Ctrl+C before running the diagnostic. Use a reference such as `demo-visitor` on the form, or keep the suggested value.

On a Windows network that uses a certificate already trusted by the system, PowerShell can set `$env:NODE_OPTIONS = '--use-system-ca'` before the setup commands so Node uses that trust store.

## The flow

1. `/campaign/before` receives `campaign_id=DEMO%2BLaunch%2F26` and sends a `307` with `/request-demo` as the location. The fixed `/campaign/after` fixture includes the campaign ID in that location.
2. The lead form requires an explicit tracking choice. With consent and a campaign ID, it includes `campaign_id` in the JSON request. With declined tracking or no ID, it leaves that key out.
3. `POST /api/crm/leads` creates a lead and returns `201` with a generated ID. The API uses `sourceCampaignId` for the stored value and uses `null` when unattributed. `GET /api/crm/leads/{id}` reads the persisted record independently.

The CRM writes one JSON file per lead beneath `.lab-data`. The browser test server uses `.lab-data/test`, separate from the interactive `.lab-data/leads` directory. Lead IDs in the diagnostic output appear as `<lead-id>` and the output includes the consent decision and campaign attribution only.

## Evidence and walkthrough

- [Observed HTTP trace and test results](docs/observed-trace.md)
- [Two-minute walkthrough and customer fix checklist](docs/walkthrough.md)

## CV bullet

- Built a Next.js and Playwright diagnostics lab that pinpointed campaign attribution lost in an HTTP redirect and verified consent-aware lead records through a simulated local CRM API.
