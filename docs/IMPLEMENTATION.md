# NextNotify MVP — implementation and operating contract

User requested implementation from NNOT-A01 R01–R05 and NNOT-P01 on 2026-12-04 (Europe/Istanbul). This is a product MVP, not evidence of measured human benefit or a production release.

## Inventory and architecture (NOT-00)

Baseline: NextNotify `fc7ba999` contains documentation only. Historical shared NextLife shell `8bb80312` is Angular 21 with an existing right panel, NextID bearer interceptor, language/theme services and API gateway. NextSupport `08e0e197` is Python/PostgreSQL with authorized ticket detail and a durable transactional outbox. No existing notification store was found in these reviewed sources.

Decision: keep the shared Angular shell and the existing NextSupport database/outbox. Build the independent notification service on Node 24.16.0 using native HTTP, crypto and SQLite; no new npm dependencies, broker or external notification provider. This avoids adding a Spring runtime solely for a small inbox. SQLite WAL is a **single-instance MVP**: use a local persistent volume, one service replica and SQLite backup API/offline backup; never share the database over NFS. Horizontal scale requires a reviewed database migration. Node's bundled SQLite and base-image provenance must be included in the release inventory; an independent security/license review is not claimed.

The canonical frontend was subsequently centralized in NextDesign (`d4a25dec`). NextDesign PR #4 is the current deployment target and passed its central test, production-build, Docker and smoke workflow. NextLife PR #10 is closed as superseded; its source remains a compatibility reference. NextConfig PR #16 owns institution wiring.

## Implemented

- Version 1 events with issuer-authenticated producer client, tenant from the signed institution scope, source allowlist and source-owned recipients; transactional per-recipient delivery and replay deduplication.
- Durable own inbox/history/count, module/status/date/priority/search filters; idempotent source-confirmed read and separate explicit dismissal. Source business state is never modified.
- Existing header bell/right panel connected to the same service; full `/nextnotify` route, preview, errors and empty states, keyboard controls, shared colors and EN/TR/DE/AR including RTL. Poll/focus refresh converges views within 15 seconds. Failed refresh shows unavailable count rather than false zero.
- Person-owned in-app/module/category immediate/off preferences and stored language preference. External email/push/SMS, quiet hours, day/timezone rules, digest scheduling and essential policy overrides are deferred; UI does not pretend these exist. Existing delivered history stays available after opting out. Language preference is stored for future event template rendering; this MVP displays safe source-supplied text with localized interface labels.
- NextSupport is the first source: optional source bridge adds generic status/comment/assignment notifications to its existing outbox, worker publishes using service credentials and retries safely. Internal notes do not notify requesters. Source ticket content and internal notes are not copied.
- Evaluation/help points to NextSupport with `module=nextnotify`; no evaluation database in NextNotify. NextResult retains outcome evaluation ownership; no automatic evidence transfer, public reporting or fabricated impact statistics.

## API

All routes under `/api/nextnotify`; JSON requests and responses. Bearer RS256 NextID tokens require exact issuer/audience, expiry, nonempty `sub`, and a nonempty signed `institution_id` or legacy `tenant_id`. If both are supplied, both must match. Users need realm role `nextnotify.view`; the source service account needs `nextnotify.produce`, `azp` matching `sources.json`, and the same institution claim. Do not grant producer credentials to browser clients.

| Method | Route | Contract |
|---|---|---|
| POST | `/events` | `version, source, eventId, target, title, preview, category, priority, recipients`; optional `expiresAt`; tenant never accepted from body |
| GET | `/inbox` | Own records; `page,size,status,source,priority,search,from,to`; includes authoritative unread count |
| GET | `/count` | Own nonexpired unread and nondismissed count |
| GET/PUT | `/preferences` | Own language/inApp/modules/categories; no contact records |
| POST | `/notifications/{id}/read` | `{receipt}` signed by authorized source after successful source authorization/loading |
| POST | `/notifications/{id}/dismiss` | Explicitly hide from unread; retain history, never set read_at |
| GET | `/health` | Non-sensitive liveness |

No bulk mark-read endpoint. Read receipt: base64url JSON + `.` + base64url HMAC-SHA256, with `sub,tenant,source,target,notification,exp`. Separate per-source secret, >=32 random characters, maximum remaining lifetime 5 minutes. The source issues it only after its normal access check and loading. Browser acknowledges after its successful source response; failures/denials/navigation alone do not clear unread. Secrets never enter runtime frontend config. The source reauthorizes every opening.

## Deployment wiring

1. Supply NextID issuer/JWKS, audience mapper `nextnotify`, tenant mapper and exact realm roles. Existing NextRole/group policy must assign these roles; no blanket admin bypass was introduced on the server. Configure source service account and tenant-bound credentials in NextConfig.
2. Generate a per-source receipt secret; mount the same `NEXTNOTIFY_SUPPORT_RECEIPT_KEY` into NextNotify and NextSupport backend only. Mount reviewed source registry and persistent notification volume. `docker compose up -d --build` starts the API on loopback 8098.
3. Deploy the companion NextSupport bridge and worker. Set `NEXTNOTIFY_ENABLED=true`, `NEXTSUPPORT_TENANT_ID`, `NEXTNOTIFY_TOKEN_URL`, `NEXTNOTIFY_CLIENT_ID`, `NEXTNOTIFY_CLIENT_SECRET`, `NEXTNOTIFY_API_URL`; its service token must contain that tenant. Run `python service/notify_worker.py` separately. Existing institution deployment is single tenant; the bridge refuses to enqueue for a different/missing tenant.
4. Deploy the companion NextDesign central frontend change using its verified immutable image and the existing NextConfig release procedure. Its nginx receives `NEXTNOTIFY_API_URL=http://hcc-nextnotify-api:8098` on a shared Docker network. Route `/api/nextnotify/` to the service on every shared-shell deployment, preserving bearer headers. Existing source module route `/nextsupport?ticket=...&notification=...` loads the precise record.
5. Add `NextNotify` to the institution NextSupport service catalog if it is absent (NextConfig owns that catalog). Keep ordinary support category fallback available; software-evaluation drafts are voluntary support records, not a validated survey instrument.
6. Backup before rollout; configure a reviewed retention/deletion process for notification, preference and source outbox data. This MVP does not automatically delete records or send sensitive audit payloads. No NextLog adapter is enabled. Do not expose the API outside the authenticated gateway. Reverse proxy supplies TLS, request limits and rate limits.

Rollback: stop the source worker first, disable optional bridge, restore prior shell/API images. Preserve the volume and NEW source events for replay; never delete history as rollback. No source schema change is required.

## Verification and remaining work

`npm test`: source/read isolation, tenant denial, replay, source ownership, opt-out, critical respecting opt-out, restart, expiry, filters, dismissal, HTTP handler boundary, real RS256 claims/signature validation and Python/Node receipt interoperability. Synthetic only. Socket binding and full Angular bundling are restricted by the execution sandbox; Angular compiler check is recorded with the companion shell changes; the centralized NextDesign CI subsequently completed tests, production build, Docker packaging and smoke verification. NextSupport PostgreSQL-backed source tests and Docker packaging also passed in its CI. These synthetic checks do not verify actual realm mappings or production rollout. No live provider, production delivery, actual NextID realm mapping, database-backed source integration or assistive-technology pilot is claimed.

Full R03/R04/R05 pilot remains: independently reviewed beneficiary tasks, baseline, voluntary feedback through NextSupport, distinct operational vs self-reported evidence in NextResult, denominators/missingness/harms, no employee/student rankings. Node event loop/SQLite throughput, key rotation, retention, independent accessibility/security review and broader module contracts remain release work. E-mail/SMS and production rollout are outside this MVP.


Coordinated reviews: [NextNotify #1](https://github.com/human-centered-computing/nextnotify/pull/1), [NextSupport #2](https://github.com/human-centered-computing/nextsupport/pull/2), [NextDesign #4](https://github.com/human-centered-computing/nextdesign/pull/4), [NextConfig #16](https://github.com/human-centered-computing/nextconfig/pull/16). No runtime release/merge is implied by creating these reviews.
