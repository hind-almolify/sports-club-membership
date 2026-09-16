# University Sports Club

Next.js membership experience with Arabic (default) and English, backed by Supabase.

## Run and verify

Node.js 22.13+ and npm are required. Configure server-only SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local. Run npm install, npm run dev, and open http://localhost:3000. Production: npm run build then npm start. Run npm test and npm run typecheck for validation.

## Sections and member records

lib/committees.ts is the shared source of official Arabic/English names, stable zone codes A–F, and map angles. A (Administrative Structure) occupies the center of the upper main stand with a subtle architectural frame and aligned seat rows; zone size, seat size, palette and interactions remain consistent with the other zones. Full names appear beside the map and in accessible zone labels; compact codes keep the map legible on phones.

The members table supplies name, academic_id, committee, committee_code and seat_number. An exact official Arabic/English name takes precedence over legacy codes; otherwise A–F resolve directly. B–F represent Sports Events, Sports Programs, Public Relations, Coordination, and Media respectively. Existing seat numbers are preserved, including prefixes different from the new zone code. Unrecognized names/codes (including retired G) require an explicit database correction; the app never invents a section or a seat. No database records are modified by this update.

Flow: Academic ID → assigned section → assigned seat → membership ticket. A real member record is required; no demo IDs are enabled. The shared section configuration also supplies ticket exports and public QR verification names. QR verification exposes only name, section and seat, never the academic ID. An optional WebMCP action opens the member pass; the regular interface works independently.

To rename a section, update its configuration entry while preserving its code. When adding/removing zones, update the configured angles to distribute them evenly and migrate affected member records explicitly.
