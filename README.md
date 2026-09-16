# University Sports Club

Next.js membership experience with Arabic (default) and English, backed by Supabase.

## Run and verify

Node.js 22.13+ and npm are required. Configure server-only SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local. Run npm install, npm run dev, and open http://localhost:3000. Production: npm run build then npm start. Run npm test and npm run typecheck for validation.

## Sections and member records

lib/committees.ts is the shared source of official Arabic/English names, stable zone codes A–F, and map angles. A (Administrative Structure) occupies the center of the upper main stand with a subtle architectural frame and aligned seat rows; zone size, seat size, palette and interactions remain consistent with the other zones. Full names appear beside the map and in accessible zone labels; compact codes keep the map legible on phones.

The members table supplies name, academic_id, committee, committee_code, seat_number and optional nullable role. An exact official Arabic/English name takes precedence over legacy codes; otherwise A–F resolve directly. B–F represent Sports Events, Sports Programs, Public Relations, Coordination, and Media respectively. Existing seat numbers are preserved, including prefixes different from the new zone code. Unrecognized names/codes (including retired G) require an explicit database correction; the app never invents a section or a seat. No database records are modified by this update.

Flow: Academic ID → assigned section → assigned seat → membership ticket. A real member record is required; no demo IDs are enabled. The shared section configuration also supplies ticket exports and public QR verification names. QR verification exposes name, section and seat, plus the stored role for Section A only, never the academic ID. An optional WebMCP action opens the member pass; the regular interface works independently.

To rename a section, update its configuration entry while preserving its code. When adding/removing zones, update the configured angles to distribute them evenly and migrate affected member records explicitly.

## Changed files

- lib/committees.ts: six official bilingual sections, A main-stand placement, shared record resolver.
- lib/types.ts: section positioning and optional main-stand metadata.
- lib/members.ts: resolve database records to configured sections without changing seats.
- app/api/members/lookup/route.ts: return canonical section names, the original database committee code and optional role.
- app/page.tsx: use shared sections throughout the membership journey.
- components/stadium-map.tsx: six balanced zones, subtle main-stand frame and aligned seats for A, accessible full names.
- components/membership-ticket.tsx: select the Section A accreditation variant or retain the regular ticket, sharing download/share actions.
- lib/ticket-export.ts: include zone code in shared/exported tickets and wrap long names.
- lib/verify-member.ts: use canonical names on QR verification.
- app/verify/[seatNumber]/page.tsx: inclusive committee/section field label.
- lib/translations.ts: Arabic/English section terminology; remove temporary-name copy.
- app/globals.css: prevent long section names overflowing existing layouts.
- lib/members.test.ts: cover all six mappings, legacy named records and unchanged seat identities.
- lib/verification.test.ts: update expected verification query.
- tests/sections.browser.mjs: browser journey, bilingual rendering, map selection, seat tap targets, overflow and image-download checks using intercepted test records.
- README.md: current setup, section mapping and data compatibility notes.

Browser checks require Playwright and installed Chrome. With the app running on localhost:3000, run node --experimental-strip-types tests/sections.browser.mjs. Set PLAYWRIGHT_PATH to the Playwright package directory if it is supplied externally. Browser fixtures intercept lookup responses only; no Supabase records are created or changed.

## Section A accreditation pass

A member receives the VIP / Main Stand pass when the database committee_code is A and the resolved section is Administrative Structure. The source database code is retained as Member.committeeCode so legacy records in other codes cannot acquire a pass solely from a matching section name. Sections B–F retain the existing ticket markup and export. This is a visual membership credential, not a new authorization system.

The lookup query includes role. Optional string/null values flow to the Member type; non-empty text is preserved exactly and never translated or hardcoded. Missing, null, empty and whitespace-only roles render no role row. Public verification queries role but includes it in its result only for Section A and does not select academic IDs.

Manual test: use an existing members row with committee_code A, committee الهيكلة الإدارية, a valid nine-digit academic_id, and seat_number. Set role to a short or long Arabic position, then enter that academic ID and follow section → seat → ticket. Confirm the role beneath the name, switch languages, download the image and open its QR verification URL. Repeat with role null or empty, then a B–F member; the regular member should receive the original ticket. No database migration or member records were changed by this feature.

Additional changed files: components/section-a-pass.tsx (credential layout); lib/section-a-pass.ts (eligibility and optional-role handling); lib/section-a-export.ts (responsive-height PNG credential); lib/types.ts and lib/members.ts (source code and role); lib/translations.ts (new labels); app/globals.css (scoped credential styles); lib/verify-member.ts and app/verify/[seatNumber]/page.tsx (public role); lib/ticket-export.ts (variant routing and shared text); existing unit tests and tests/section-a-pass.browser.mjs (integration coverage).

Run the isolated production browser test after npm run build: node --experimental-strip-types tests/section-a-pass.browser.mjs. It starts a dummy local Supabase-compatible service and a separate Next server with test-only credentials; it never reads or modifies real member records. Supply PLAYWRIGHT_PATH when using an external Playwright installation. Screenshots and downloaded images are saved to tests/pass-artifacts. TEST_WIDTHS can limit widths for a focused rerun.

Validation for the Section A pass: npm test (7 passing tests), npm run typecheck and npm run build passed. The isolated production browser suite passed at 1440, 768 and 320 pixels for short/long/null/undefined/empty/whitespace roles, a regular member, both languages, downloads and public verification. All six exported Arabic/English PNG QR codes were decoded and matched the expected member verification URLs. A focused 320-pixel rerun covers the final spacing adjustment.
