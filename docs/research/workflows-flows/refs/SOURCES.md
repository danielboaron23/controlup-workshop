# Sources — Workflows → Flows design research

Read on 2026-12-21. Screenshots belong to the products' owners. They are kept here with
their source, for research and commentary only.

**Seen** means there is an image and the observation comes from the image. **Read** means
the page describes it in text only.

## Chapter 1 · Competitors (public web pages)

| File | Product | Seen or read | What it shows | Source |
|---|---|---|---|---|
| `competitors/controlup-flows-list.png` | ControlUp Workflows (the baseline) | Seen | The Flows tab: the table of flows, filters, "Create new flow" | https://support.controlup.com/docs/create-workflows |
| `competitors/controlup-builder-canvas.png` | ControlUp Workflows | Seen | The builder: node library, canvas with the Start node, top bar | https://support.controlup.com/docs/create-workflows |
| `competitors/controlup-start-node-panel.png` | ControlUp Workflows | Seen | The Start node's settings panel: trigger type | https://support.controlup.com/docs/create-workflows |
| `competitors/controlup-skip-failed-node.png` | ControlUp Workflows | Seen | A run on the canvas: a node marked as skipped after "Ignore error" | https://support.controlup.com/docs/create-workflows |
| `competitors/controlup-ai-summary-failure.png` | ControlUp Workflows | Seen | A failed run on the canvas, with an AI summary of the cause | https://support.controlup.com/docs/create-workflows |
| `competitors/controlup-overview.png` | ControlUp Workflows | Seen | The Overview tab: totals of runs, by outcome and by trigger | https://support.controlup.com/docs/workflows-overview-and-features |
| `competitors/controlup-decision-node.png` | ControlUp Workflows | Seen | A Decision node with Approve and Reject paths | https://support.controlup.com/docs/october-2025 |
| `competitors/nexthink-workflows-list.png` | Nexthink Workflows | Seen | The list of workflows: Active switch, origin, triggers, Valid | https://docs.nexthink.com/platform/user-guide/workflows/managing-workflows |
| `competitors/nexthink-sharing.png` | Nexthink Workflows | Seen | Share workflow: View dashboards, Edit, Execute per profile | https://docs.nexthink.com/platform/user-guide/workflows/managing-workflows |
| `competitors/nexthink-run-on-devices.png` | Nexthink Workflows | Seen | Running on demand: devices selected in a results table, "2.4k devices · Execute action" | https://docs.nexthink.com/platform/user-guide/workflows/managing-workflows |
| `competitors/nexthink-designer.png` | Nexthink Workflows | Seen | The designer: canvas, Toolbox, minimap, "Valid workflow" | https://docs.nexthink.com/platform/user-guide/workflows/creating-workflows |
| `competitors/nexthink-targets.png` | Nexthink Workflows | Seen | Workflow details: triggers and targets (devices, users, sessions) | https://docs.nexthink.com/platform/user-guide/workflows/creating-workflows |
| `competitors/nexthink-errors-panel.png` | Nexthink Workflows | Seen | Validation: an errors panel, the step outlined, "Invalid workflow" | https://docs.nexthink.com/platform/user-guide/workflows/creating-workflows |
| `competitors/nexthink-expired-path.png` | Nexthink Workflows | Seen | A step with two outcomes, Executed and Expired, each with its own path | https://docs.nexthink.com/platform/user-guide/workflows/creating-workflows |
| `competitors/nexthink-executions.png` | Nexthink Workflows | Seen | The workflow's overview: executions by outcome, a table per device, one execution's steps | https://docs.nexthink.com/platform/user-guide/workflows/monitoring-workflows-dashboard |
| `competitors/ivanti-bot-example.png` | Ivanti Neurons Bots | Seen | A bot of three stages under a Schedule trigger, with a count on each stage | https://docs.ivanti.com/neurons/help/en_us/getting-started-with-bots |
| `competitors/tanium-add-step.png` | Tanium Automate | Seen (marketing image) | "Add a Step": the catalogue of steps, including "Require User Confirmation" and "Verify Condition" | https://www.tanium.com/products/tanium-automate |
| `competitors/tanium-playbook-runs.png` | Tanium Automate | Seen (marketing image) | Playbooks → Playbook Runs: a table of runs with status icons | https://www.tanium.com/products/tanium-automate |
| `competitors/tanium-run-steps.png` | Tanium Automate | Seen (marketing image) | One run: numbered steps in order, a bar per step, Pause · Resume · End | https://www.tanium.com/products/tanium-automate |
| `competitors/intune-script-settings.png` | Microsoft Intune Remediations | Seen | Create custom script: a five-step form, no builder | https://learn.microsoft.com/en-us/intune/device-management/tools/deploy-remediations |
| `competitors/intune-report-overview.png` | Microsoft Intune Remediations | Seen | A remediation's overview: device counts by outcome | https://learn.microsoft.com/en-us/intune/device-management/tools/deploy-remediations |
| `competitors/intune-device-status.png` | Microsoft Intune Remediations | Seen | Device status: one row per device, detection and remediation status | https://learn.microsoft.com/en-us/intune/device-management/tools/deploy-remediations |

### Read only (no image)

| Product | What the page says | Source |
|---|---|---|
| Ivanti Neurons Bots | The bots list has the statuses Draft, Inactive, Active, Disabled, Expired, and two alert icons: "action required" (blocks running) and "warning" | https://docs.ivanti.com/neurons/help/en_us/bots-homepage |
| Ivanti Neurons Bots | A Schedule trigger has: target groups; a target scope from 10% to 100% of the devices, picked at random; a choice to run on online devices only or to queue offline ones for up to 28 days; and a device limit that fails the whole run if exceeded | https://docs.ivanti.com/neurons/help/en_us/bots-editor |
| Ivanti Neurons Bots | Results count devices by state: In scope, Unavailable (offline), Targeted, Successful, With error, In progress. A run can be cancelled. Results can be filtered by version | https://docs.ivanti.com/neurons/help/en_us/bots-results |
| Ivanti Neurons Bots | Two or more stages can be selected and run against one device as a test | https://docs.ivanti.com/neurons/help/en_us/bots-editor |
| Ivanti Neurons Bots | Running on several devices needs its own permission ("Perform Custom Actions on Multiple Devices") | https://docs.ivanti.com/neurons/help/en_us/bots-editor |
| Tanium Automate | Playbooks are sequences of steps with conditions, targeted at endpoints by dynamic criteria; an operator can be required to authorise single steps; only the playbooks a user may run are shown to them | https://www.tanium.com/blog/tanium-automate-orchestration-and-automation-at-scale · https://www.tanium.com/blog/new-features-tanium-automate-tech-talks-143 |
| Nexthink Workflows | A step that acts on a device has a timeout; when it passes, the "Expired" path runs, and if that path is not connected the workflow stops | https://docs.nexthink.com/platform/user-guide/workflows/creating-workflows |
| Microsoft Intune Remediations | Assigned to device groups, with include and exclude groups; runs once, hourly or daily; a missed run happens when the device is next online; no staging or approval is described | https://learn.microsoft.com/en-us/intune/device-management/tools/deploy-remediations |
| ControlUp Workflows | Failure notifications are off by default; a node times out after 60 minutes and a flow after 24 hours; roles are admin, editor, viewer | https://support.controlup.com/docs/create-workflows · https://support.controlup.com/docs/permissions-reference |

### Not looked at

| Product | Why |
|---|---|
| Omnissa Workspace ONE Freestyle Orchestrator | Both public pages refused to load (HTTP 403). Nothing is reported for it |
| Ivanti Neurons Bots: list, targeting and results screens | The documentation describes them in text and shows icons only. One screenshot was found |
| Nexthink: the settings of a remote-action step | No screenshot on the pages that were read |

## Chapter 2 · Inspiration (Mobbin)

| File | Product | Seen or read | What it shows | Source |
|---|---|---|---|---|
| `inspiration/pipedrive-builder-steps.jpg` | Pipedrive | Seen | An automation as numbered steps in one column, with a "Next step" picker beside it | https://mobbin.com/screens/c878ffe9-29df-4eed-a916-eea99ad2b3cc |
| `inspiration/airtable-automation.jpg` | Airtable | Seen | Trigger and actions in one column, an ON switch, run history and revision history | https://mobbin.com/screens/38948f83-ff8e-4e34-acfc-544633207ad4 |
| `inspiration/zapier-failed-step.jpg` | Zapier | Seen | A step that failed its test, with the reason and "Retest step"; Success and Error paths | https://mobbin.com/screens/3b094611-95a8-4d5a-a6c4-9833bd11f363 |
| `inspiration/remote-builder.jpg` | Remote | Seen | A canvas with one "Select step" slot, a Draft label, "Save as draft" and "Publish" | https://mobbin.com/screens/f54adf66-225d-467a-a7f6-65327700c496 |
| `inspiration/klaviyo-ready-to-send.jpg` | Klaviyo | Seen | "Ready to send?": a checklist that starts with "5 estimated recipients", each line with Edit | https://mobbin.com/screens/01d713d4-4398-4515-adf1-d6ca752089a4 |
| `inspiration/customerio-review.jpg` | Customer.io | Seen | A review step with a count of people, a warning, and an error that blocks sending | https://mobbin.com/screens/1bf2ba3d-44c9-4580-b59e-ced6656114ba |
| `inspiration/deel-review-recipients.jpg` | Deel | Seen | Review before a bulk message: "Send to 19 workers" with the list of names | https://mobbin.com/screens/e0f2d48b-8178-47ca-ac28-35338c9ebb0d |
| `inspiration/mailchimp-automations-list.jpg` | Mailchimp | Seen | A list of automations: Active or Paused, with Started, In progress and Completed counts on each row | https://mobbin.com/screens/6d43ea32-2fe0-4b8c-bfbe-bddc398f79c8 |
| `inspiration/n8n-executions.jpg` | n8n | Seen | Five numbers above the table (executions, failed, failure rate…), then every execution with its status | https://mobbin.com/screens/b759b3dc-8a0f-4575-8f63-f25b15485fbf |
| `inspiration/gumloop-tasks.jpg` | Gumloop | Seen | Runs filtered by tabs: All, Completed, Approval Required, Failed | https://mobbin.com/screens/e65b28c5-8cb8-4932-9218-c9ecc10f0a83 |
| `inspiration/buffer-partial-result.jpg` | Buffer | Seen | The result of a bulk action: "1 post scheduled · 2 posts with errors", one row per item | https://mobbin.com/screens/db8f16a0-2197-45e1-a28a-6ce1d95cc33c |
| `inspiration/klaviyo-completed-with-errors.jpg` | Klaviyo | Seen | "Completed with errors": what worked, how many were skipped and why, and the next step | https://mobbin.com/screens/0bcc5375-69fe-4eda-91f6-8b28ca3a5e8b |
| `inspiration/railway-failed-deploy.jpg` | Railway | Seen | A failed run as a list of stages, the failed stage open with the reason and a fix button | https://mobbin.com/screens/a772bb45-e352-4362-bcb6-48ba146bd3e9 |
| `inspiration/asana-request-access.jpg` | Asana | Seen | No access: "request access", with a message for the approver | https://mobbin.com/screens/92f8660a-4efb-48aa-a61f-35d3d45e3997 |
| `inspiration/databricks-failed-pipeline.jpg` | Databricks | Seen | A failed pipeline run: stages in order with the failed one marked, and "Select tables for refresh" to run again on a chosen part. Added after the analyst's pass | https://mobbin.com/screens/6446ee2e-ff15-40e9-8cf2-3fc475a94117 |
| `inspiration/kajabi-disabled-in-place.jpg` | Kajabi | Seen | An automation that can be set up but not sent: "Email sending is disabled", the reason, and a link to the way forward, inside the form. The block is a plan limit, not a permission. Added after the analyst's pass | https://mobbin.com/screens/1563fa35-7972-4996-80e6-716e989267c2 |

### What Mobbin did not have

- No screen of "run again only on the items that failed". Two more searches after the
  analysis did not find one either. The nearest is Databricks' "Select tables for refresh"
  on a failed run.
- No screen of an action that is disabled in place because of the user's permission, with a
  way to ask for it. The results for "no permission" were full-page blocks or plan limits.
- The two references marked "Added after the analyst's pass" were read by the research
  skill itself, not by the `competitive-analyst` agent.
- The queries, all on `platform: web`: "automation builder with a trigger and a list of
  action steps" · "workflow run details showing which steps failed" · "review summary before
  sending a campaign showing number of recipients" · "list of automations with status and
  last run result" · "action disabled because the user has no permission, with a request
  access option" · "bulk action results with some items failed and a retry failed option" ·
  "CI pipeline run page with failed jobs and a re-run failed jobs button" · "disabled button
  with a tooltip explaining the user's role cannot do this".

Mobbin collection (private): https://mobbin.com/collections/98f7bcb4-3c03-4a03-b053-caaa7c428292/mobile/screens
