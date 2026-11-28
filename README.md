# DO AI PM Studio — Overseas Engineering & Fixed-Scope USD Sprints

**Live Studio & Instant USD Quote Calculator:** [https://hire.doaipm.com](https://hire.doaipm.com)

Zero-dependency ES2022 Cloudflare Worker powering **Xiangdong Li (`@zhitongblog`)**'s independent international engineering studio for:

- **72-Hour AI MVP / Edge Web Apps** (`$1,200` fixed scope)
- **Custom Atlassian Forge + Rovo AI / MCP Apps** (`$2,400` fixed scope)
- **Custom MCP Servers (TypeScript / Rust), Open Agentic Web & Hardware/Data Diagnostics** (`$3,800+` fixed scope)

## Start a Project Inquiry

1. Use the interactive **Instant USD Scope Calculator** at [https://hire.doaipm.com/#calculator](https://hire.doaipm.com/#calculator) to generate a structured scope & milestone brief.
2. Click **"Open GitHub Inquiry Issue"** or [open an issue directly here](https://github.com/zhitongblog/overseas-hire-studio/issues/new) with your brief (no confidential credentials required — public summary or NDA request is welcome).

## Architecture & Verification

- **Runtime:** Pure ES2022 Cloudflare Workers (`0` runtime dependencies)
- **API Endpoints:**
  - `GET /api/health` — Live service health check
  - `GET /api/portfolio` — Verifiable shipped portfolio metadata
  - `POST /api/estimate` — Deterministic USD scope, timeline & milestone calculator
  - `POST /api/inquiry` — Generates a formatted Markdown brief + prefilled GitHub issue URL
- **Tests:** `npm test` (`node --test`, 5/5 passing)

## Local Development

```bash
npm test
npx wrangler dev
```
