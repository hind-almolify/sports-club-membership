# University Sports Club

Mobile-first Next.js, TypeScript and Tailwind CSS prototype. Mock data only; no database or authentication.

## Local preview

Requires Node.js 22.13+ and npm.

```sh
npm install
npm run dev
```

Open http://localhost:3000. To preview on a phone connected to the same Wi-Fi, use the Network URL printed by Next.js (allow local-network access through the firewall if prompted).

Demo Academic ID: **442013456** (Arabic numerals also accepted).

Flow: Find your seat → enter Academic ID → select committee D → click seat D-024 → membership ticket. Other committee sections can be explored; only the member’s assigned seat opens her ticket.

## Verification

```sh
npm run typecheck
npm test
npm run build
```

For a production preview, run `npm start` after building.

Member records and committee labels are in `lib/members.ts`. The QR is explicitly a non-scannable visual placeholder. All data is bundled for demonstration, not a secure member system. Refreshing returns to the landing page. The arena is an interactive SVG with keyboard-accessible committee sections and native seat buttons. Transitions respect reduced-motion preferences. No external images or fonts are needed.

An optional, feature-detected WebMCP action opens the mock pass in supported browsers. Its runtime contract has not been verified in a WebMCP-enabled browser. The regular interface works independently. For phone preview, replace localhost with your computer's LAN IPv4 address; 0.0.0.0 is a bind address, not a phone preview URL.

Development and production use separate generated directories (.next and .next-production) to keep local previews independent of production builds.

Automatic build-directory cleanup is disabled because OneDrive marks generated directories as Windows reparse points. If you later move the project outside OneDrive, you can remove cleanDistDir from next.config.mjs to restore default cleanup.
