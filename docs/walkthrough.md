# Two-minute walkthrough

| Time | Show and explain |
| --- | --- |
| 0:00-0:20 | Open the local lab and select **Start before fix**. The entry link contains the synthetic campaign ID `DEMO+Launch/26`. |
| 0:20-0:45 | Choose **Send campaign attribution** and create the lead. In the captured trace, the `307 Location` is `/request-demo` and the CRM read-back returns `sourceCampaignId=null`. The lead is present. |
| 0:45-1:10 | Return to the lab and select **Start after fix**. Choose **Send campaign attribution**. Point out the encoded ID in `Location` and the exact decoded value `DEMO+Launch/26` in the CRM record. |
| 1:10-1:35 | Start again with **Start after fix**, choose **Skip campaign attribution**, and submit. The form leaves `campaign_id` out of the POST and a single lead is created with `sourceCampaignId=null`. |
| 1:35-2:00 | Show the output from `npm run diagnose`. Point to the first losing hop, the exact fixed value and the `200` read-back in each case. The verification uses Chromium and the local simulated CRM API. |

Have the diagnostic output ready before opening the interactive server. The [committed trace](observed-trace.md) also works for a walkthrough.

## Customer fix checklist

- Capture a synthetic click and record each HTTP status and redirect `Location` up to the form. Find the first hop where the campaign ID is absent or changed.
- In that redirect, carry the campaign key through to the destination. Check a value with reserved characters and compare the exact decoded value on arrival.
- Confirm the form sends the ID only after an explicit tracking opt-in. Submit with tracking declined and verify the request body omits the key.
- Confirm the CRM mapping and read each newly created lead back by its returned ID. Check the expected field and one successful lead creation for the opt-in and opt-out cases.
- Repeat from fresh browser contexts and save the sanitized trace and tested commit with the regression checks.
