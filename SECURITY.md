# Security & Clinical Data Safety Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.1.x` | ✅ Active support (security & pharmacological data fixes) |
| `1.0.x` | ⚠️ Upgrade to `>= 1.1.0` recommended |

## Zero-Telemetry & Privacy Architecture

BianYao (`bianyao-otc-conflict-radar`) is a **100% client-side, zero-dependency application**:
- **No backend servers, analytics trackers, or external CDN scripts** are loaded.
- Bookmarked household medicines (`bianyao_cabinet_v1`) stay strictly in the user's local browser `localStorage`.
- Shareable tray links (`?tray=...`) only encode public item IDs when explicitly copied by the user.

## Reporting Code Vulnerabilities

If you discover a security vulnerability (such as DOM XSS via URL parameters, Shadow DOM escaping issues, or path traversal in `scripts/dev-server.mjs`), please report it privately via **GitHub Security Advisories** (`Security -> Report a vulnerability` on `https://github.com/aicuc/otc-conflict-radar/security`) rather than opening a public exploit issue. We aim to triage and patch confirmed vulnerabilities within **48 hours**.

## Reporting Urgent Pharmacological Data Discrepancies

If you are a pharmacist or clinician and spot an inaccurate `mg` strength, outdated formulation, or missing critical contraindication on any item in `src/data/medications.js` or `src/data/rules-and-presets.js`, please open a high-priority issue with the `[Pharmacology Fix]` prefix citing the official NMPA / FDA DailyMed package insert so we can verify and release a patch immediately.
