/**
 * Shared Project Scope & Instant USD Quote Engine
 * Zero external dependencies — runs identically on Cloudflare Workers & Node.js.
 */

export const STUDIO_META = Object.freeze({
  brand: 'DO AI PM Studio · Xiangdong Li (@zhitongblog)',
  tagline: 'Independent AI Systems, Atlassian Forge/MCP & Edge MVP Engineer (Shipped in 72 Hours)',
  domain: 'hire.doaipm.com',
  availability: 'Available for 2 Fixed-Scope Sprints · Dec 2026',
  hourlyRateUsd: 65,
  dayRateUsd: 450,
  links: Object.freeze({
    github: 'https://github.com/zhitongblog',
    devpost: 'https://devpost.com/lixd220',
    website: 'https://doaipm.com/',
    contra: 'https://contra.com/pilozlra/services',
    inquiryRepo: 'https://github.com/zhitongblog/overseas-hire-studio/issues/new',
  }),
});

export const PACKAGES = Object.freeze([
  {
    id: 'sprint-ai-mvp',
    badge: 'SPRINT 01 · FASTEST LAUNCH',
    popular: false,
    name: '72-Hour AI MVP / Edge Web App',
    priceLabel: '$1,200',
    priceNote: 'Fixed scope · 3 days',
    milestoneSummary: '50% deposit / 50% on live handoff',
    contraUrl: 'https://contra.com/s/26crvEmN-72-hour-ai-web-mvp-on-cloudflare-workers-edge',
    defaultTrack: 'ai-mvp',
    defaultComplexity: 'focused',
    defaultAddons: ['test-ci', 'edge-deploy'],
    summary: 'Full working web app or AI agent deployed on Cloudflare Workers with custom domain, clean GitHub repo, automated tests, and 2 revision rounds.',
    deliverables: [
      'Production ES2022 Cloudflare Worker or zero-bloat web app',
      'Custom domain edge deployment (<25ms global TTFB)',
      'Clean GitHub repository + automated test suite',
      '2 focused revision rounds + full source IP transfer',
    ],
  },
  {
    id: 'sprint-forge-mcp',
    badge: 'SPRINT 02 · MOST POPULAR',
    popular: true,
    name: 'Custom Atlassian Forge + Rovo AI / MCP App',
    priceLabel: '$2,400',
    priceNote: 'Fixed scope · 5–7 days',
    milestoneSummary: '40% / 40% / 20% milestones',
    contraUrl: 'https://contra.com/s/kgFFYEOU-custom-atlassian-forge-rovo-ai-mcp-cloud-app',
    defaultTrack: 'forge-mcp',
    defaultComplexity: 'focused',
    defaultAddons: ['test-ci'],
    summary: 'Production Jira or Confluence Cloud Forge app ("Runs on Atlassian" eligible) with UI Kit 2, rovo:agent + rovo:mcp actions, 0 lint errors, and installable link.',
    deliverables: [
      'Jira or Confluence Cloud Forge app (Runs on Atlassian eligible)',
      'UI Kit 2 interface + rovo:agent & rovo:mcp actions',
      'Zero Forge lint errors + automated verification tests',
      'Installable distribution link + complete source repository',
    ],
  },
  {
    id: 'sprint-custom-mcp',
    badge: 'SPRINT 03 · DEEP SYSTEMS',
    popular: false,
    name: 'Custom MCP Server, Agentic Web & Hardware/Data Diagnostics',
    priceLabel: '$3,800+',
    priceNote: 'Fixed scope · 7–14 days',
    milestoneSummary: '40% / 40% / 20% milestones',
    contraUrl: 'https://contra.com/s/LO32l2YA-custom-mcp-server-type-script-rust-and-agent-gates',
    defaultTrack: 'custom-mcp',
    defaultComplexity: 'focused',
    defaultAddons: ['test-ci', 'edge-deploy'],
    summary: 'Production TypeScript/Node.js or Rust MCP server, cross-origin Open Agentic Web (MVP 0.3), fail-closed approval gates, or PCBA/BOM/telemetry diagnostics.',
    deliverables: [
      'Production TypeScript/Node.js or zero-dependency Rust MCP server',
      'Fail-closed human-in-the-loop approval gates & audit logs',
      'Open Agentic Web (MVP 0.3) or hardware/BOM telemetry pipelines',
      'CI verification harness + architecture & deployment runbook',
    ],
  },
]);

export const TRACKS = Object.freeze({
  'ai-mvp': {
    id: 'ai-mvp',
    label: 'AI Web MVP',
    shortLabel: 'AI Web MVP',
    baseUsd: 1200,
    baseDays: 3,
    description: 'Cloudflare Worker / Edge AI web app, custom APIs, clean UI & tests',
  },
  'forge-mcp': {
    id: 'forge-mcp',
    label: 'Atlassian Forge + Rovo/MCP',
    shortLabel: 'Atlassian Forge + Rovo/MCP',
    baseUsd: 2400,
    baseDays: 6,
    description: 'Jira / Confluence Cloud Forge app, UI Kit 2, rovo:agent & rovo:mcp',
  },
  'custom-mcp': {
    id: 'custom-mcp',
    label: 'Custom MCP Server / Rust',
    shortLabel: 'Custom MCP / Rust',
    baseUsd: 3800,
    baseDays: 10,
    description: 'TypeScript or Rust MCP server, fail-closed gates, hardware/data diagnostics',
  },
  'arcade-game': {
    id: 'arcade-game',
    label: 'Interactive Arcade / Mini-Game',
    shortLabel: 'Interactive Arcade',
    baseUsd: 1600,
    baseDays: 4,
    description: '60fps HTML5 Canvas + Web Audio brand game, telemetry & edge leaderboard',
  },
  'agentic-web': {
    id: 'agentic-web',
    label: 'Open Agentic Web Peer',
    shortLabel: 'Open Agentic Web',
    baseUsd: 2800,
    baseDays: 7,
    description: 'Dual-origin Open Agentic Web MVP 0.3 hub/peer + live /mcp endpoints',
  },
});

export const COMPLEXITIES = Object.freeze({
  focused: {
    id: 'focused',
    label: 'Focused MVP',
    priceMultiplier: 1.0,
    daysMultiplier: 1.0,
    description: 'Single core workflow, crisp UI, production deploy',
  },
  production: {
    id: 'production',
    label: 'Production Multi-Feature',
    priceMultiplier: 1.45,
    daysMultiplier: 1.5,
    description: 'Multi-role flows, external API integrations, telemetry & staging',
  },
  enterprise: {
    id: 'enterprise',
    label: 'Enterprise + Security Gates',
    priceMultiplier: 2.0,
    daysMultiplier: 2.0,
    description: 'Fail-closed approval gates, RBAC/audit logs, compliance hardening',
  },
});

export const ADDONS = Object.freeze({
  'test-ci': {
    id: 'test-ci',
    label: 'Automated Test Suite + CI',
    priceUsd: 250,
    deltaDays: 1,
    description: 'node:test / Rust unit + integration suite with GitHub Actions CI',
  },
  'edge-deploy': {
    id: 'edge-deploy',
    label: 'Custom Domain Edge Deploy',
    priceUsd: 200,
    deltaDays: 0.5,
    description: 'Cloudflare Workers custom domain, TLS, headers & smoke checks',
  },
  'demo-video': {
    id: 'demo-video',
    label: '90s Narrated Demo Video',
    priceUsd: 300,
    deltaDays: 1,
    description: 'Crisp English walkthrough video for stakeholders, investors, or Marketplace',
  },
  'express-48h': {
    id: 'express-48h',
    label: 'Urgent 48h Express',
    priceUsd: 600,
    deltaDays: 0,
    expediteFactor: 0.65,
    description: 'Priority queue & compressed delivery schedule',
  },
});

export const PAYMENT_RAILS = Object.freeze({
  escrow: {
    id: 'escrow',
    label: 'Upwork / Contra Escrow',
    note: 'Contra supports 0% freelancer commission; Upwork Direct Contract / Escrow available',
  },
  invoice: {
    id: 'invoice',
    label: 'Wise / Payoneer Invoice',
    note: 'Direct USD/EUR invoice with clean milestone receipts — zero marketplace markup',
  },
  github: {
    id: 'github',
    label: 'GitHub Sponsors / Milestone',
    note: 'PR-linked milestone billing ideal for OSS maintainers and engineering teams',
  },
});

export const PORTFOLIO_FILTERS = Object.freeze([
  { id: 'all', label: 'All' },
  { id: 'forge-mcp', label: 'Atlassian Forge & MCP' },
  { id: 'edge-agentic', label: 'Edge AI & Agentic Web' },
  { id: 'rust-hw-interactive', label: 'Rust / Hardware / Interactive' },
]);

export const PORTFOLIO_ITEMS = Object.freeze([
  {
    id: 'solomd-vault-bridge',
    title: 'SoloMD Vault Bridge for Confluence',
    subtitle: 'Atlassian Forge + Rovo Agent + MCP',
    categories: ['forge-mcp'],
    highlight: 'Bi-directional Markdown vault sync with native Rovo Agent & MCP actions inside Confluence Cloud.',
    metrics: ['Runs on Atlassian', 'UI Kit 2', 'rovo:agent + rovo:mcp'],
    links: [
      { label: 'Live Devpost', url: 'https://devpost.com/software/solomd-vault-bridge-for-confluence', kind: 'primary' },
      { label: 'GitHub Repo', url: 'https://github.com/zhitongblog/codegeist-solomd-confluence', kind: 'code' },
      { label: 'Demo Video', url: 'https://youtu.be/C2H7gjUSyGA', kind: 'video' },
    ],
  },
  {
    id: 'unterm-action-gateway',
    title: 'Unterm Action Gateway for Jira',
    subtitle: 'Human-in-the-loop AI Terminal Governance + Forge + Rovo MCP',
    categories: ['forge-mcp'],
    highlight: 'Fail-closed Jira approval gateway governing autonomous terminal actions through Forge and Rovo MCP.',
    metrics: ['Human-in-the-Loop Gate', 'Jira Forge App', 'Rovo MCP Actions'],
    links: [
      { label: 'Live Devpost', url: 'https://devpost.com/software/unterm-action-gateway-for-jira', kind: 'primary' },
      { label: 'GitHub Repo', url: 'https://github.com/zhitongblog/codegeist-unterm-jira', kind: 'code' },
      { label: 'Demo Video', url: 'https://youtu.be/hf6Eq58ciyA', kind: 'video' },
    ],
  },
  {
    id: 'openfab-mesh',
    title: 'OpenFab Mesh (Dual-Origin Open Agentic Web)',
    subtitle: '7/7 Worldwide Agentic Web MVP 0.3 Live Browser Checks + /mcp',
    categories: ['edge-agentic'],
    highlight: 'Dual-origin Cloudflare Worker agentic mesh passing 7/7 live browser protocol checks with native /mcp discovery.',
    metrics: ['7/7 OAW MVP 0.3 Checks', 'Dual-Origin Edge', 'Live /mcp Endpoint'],
    links: [
      { label: 'Live Hub', url: 'https://agentweb.doaipm.com', kind: 'primary' },
      { label: 'Live Peer', url: 'https://peer-fab.doaipm.com', kind: 'secondary' },
      { label: 'GitHub Repo', url: 'https://github.com/zhitongblog/oaw-openfab-hub', kind: 'code' },
    ],
  },
  {
    id: 'skyline-reflex-c9',
    title: 'Skyline Reflex: Cloud9 Booth Blitz',
    subtitle: '60fps Procedural HTML5 Canvas + Web Audio + GRID Telemetry',
    categories: ['edge-agentic', 'rust-hw-interactive'],
    highlight: 'Zero-dependency procedural 60fps arcade game with synthesized Web Audio and GRID-compatible esports telemetry.',
    metrics: ['60fps Procedural Canvas', 'Web Audio Synth', 'GRID Telemetry'],
    links: [
      { label: 'Play Live', url: 'https://c9blitz.doaipm.com', kind: 'primary' },
      { label: 'GitHub Repo', url: 'https://github.com/zhitongblog/cloud9-jetbrains-blitz', kind: 'code' },
    ],
  },
  {
    id: 'qnx-mcp-workbench',
    title: 'QNX MCP Workbench',
    subtitle: 'Zero-Dependency Rust MCP Workbench & Fail-Closed Action Gateway',
    categories: ['rust-hw-interactive'],
    highlight: 'Lightweight Rust MCP server with deterministic policy gates for embedded/RTOS target inspection and safe execution.',
    metrics: ['Zero-Dep Rust', 'MCP Protocol', 'Fail-Closed Policy'],
    links: [
      { label: 'Live Devpost', url: 'https://devpost.com/software/qnx-mcp-workbench', kind: 'primary' },
    ],
  },
  {
    id: 'hardwareguard-mcp',
    title: 'HardwareGuard MCP',
    subtitle: 'Deterministic PCBA BOM & Cross-Board Voltage Release Gate',
    categories: ['forge-mcp', 'rust-hw-interactive'],
    highlight: 'Automated PCBA bill-of-materials and cross-board rail voltage verification gate running on Forge rovo:mcp.',
    metrics: ['Forge rovo:mcp', 'PCBA / BOM Guard', 'Deterministic Gate'],
    links: [
      { label: 'Live Devpost', url: 'https://devpost.com/software/hardwareguard-mcp', kind: 'primary' },
    ],
  },
]);

function roundToNearest50(value) {
  return Math.round(value / 50) * 50;
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

/**
 * Validate and calculate fixed USD scope estimate + milestones + brief.
 * @param {object} rawInput
 */
export function calculateEstimate(rawInput) {
  if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
    return { ok: false, error: 'Request payload must be a JSON object.' };
  }

  const trackId = rawInput.track ?? 'forge-mcp';
  const complexityId = rawInput.complexity ?? 'focused';
  const paymentRailId = rawInput.paymentRail ?? 'escrow';
  const rawAddons = rawInput.addons ?? [];

  if (typeof trackId !== 'string' || !Object.hasOwn(TRACKS, trackId)) {
    return {
      ok: false,
      error: `Invalid track "${String(trackId)}". Valid tracks: ${Object.keys(TRACKS).join(', ')}.`,
    };
  }

  if (typeof complexityId !== 'string' || !Object.hasOwn(COMPLEXITIES, complexityId)) {
    return {
      ok: false,
      error: `Invalid complexity "${String(complexityId)}". Valid levels: ${Object.keys(COMPLEXITIES).join(', ')}.`,
    };
  }

  if (typeof paymentRailId !== 'string' || !Object.hasOwn(PAYMENT_RAILS, paymentRailId)) {
    return {
      ok: false,
      error: `Invalid paymentRail "${String(paymentRailId)}". Valid rails: ${Object.keys(PAYMENT_RAILS).join(', ')}.`,
    };
  }

  if (!Array.isArray(rawAddons)) {
    return { ok: false, error: 'addons must be an array of add-on IDs.' };
  }

  const uniqueAddons = [];
  for (const addonId of rawAddons) {
    if (typeof addonId !== 'string' || !Object.hasOwn(ADDONS, addonId)) {
      return {
        ok: false,
        error: `Invalid add-on "${String(addonId)}". Valid add-ons: ${Object.keys(ADDONS).join(', ')}.`,
      };
    }
    if (!uniqueAddons.includes(addonId)) {
      uniqueAddons.push(addonId);
    }
  }

  const track = TRACKS[trackId];
  const complexity = COMPLEXITIES[complexityId];
  const paymentRail = PAYMENT_RAILS[paymentRailId];

  const baseUsd = Math.round(track.baseUsd * complexity.priceMultiplier);
  let addonsUsd = 0;
  let extraDays = 0;
  let expediteFactor = 1;

  const selectedAddons = uniqueAddons.map((id) => {
    const addon = ADDONS[id];
    addonsUsd += addon.priceUsd;
    extraDays += addon.deltaDays;
    if (addon.expediteFactor) {
      expediteFactor = Math.min(expediteFactor, addon.expediteFactor);
    }
    return {
      id: addon.id,
      label: addon.label,
      priceUsd: addon.priceUsd,
    };
  });

  const fixedEstimateUsd = baseUsd + addonsUsd;
  const minUsd = Math.min(fixedEstimateUsd, Math.max(500, roundToNearest50(fixedEstimateUsd * 0.9)));
  const maxUsd = Math.max(fixedEstimateUsd, roundToNearest50(fixedEstimateUsd * 1.15));

  const rawDays = (track.baseDays * complexity.daysMultiplier + extraDays) * expediteFactor;
  const minDays = Math.max(2, Math.floor(rawDays));
  const maxDays = Math.max(minDays + 1, Math.ceil(rawDays * 1.25));

  const stage1Usd = Math.round(fixedEstimateUsd * 0.4);
  const stage2Usd = Math.round(fixedEstimateUsd * 0.4);
  const stage3Usd = fixedEstimateUsd - stage1Usd - stage2Usd;

  const milestones = [
    {
      stage: 1,
      percent: 40,
      amountUsd: stage1Usd,
      title: 'Architecture Spec, Repo Bootstrap & Clickable Preview',
    },
    {
      stage: 2,
      percent: 40,
      amountUsd: stage2Usd,
      title: 'Core Build, Automated Tests & Live Staging URL',
    },
    {
      stage: 3,
      percent: 20,
      amountUsd: stage3Usd,
      title: 'Final QA, Custom Domain Handoff & Full IP Transfer',
    },
  ];

  const context = {
    name: sanitizeText(rawInput.name, 120),
    organization: sanitizeText(rawInput.organization, 120),
    contactHandle: sanitizeText(rawInput.contactHandle, 160),
    summary: sanitizeText(rawInput.summary, 2000),
  };

  const estimate = {
    currency: 'USD',
    track: { id: track.id, label: track.label, baseUsd: track.baseUsd },
    complexity: { id: complexity.id, label: complexity.label, multiplier: complexity.priceMultiplier },
    addons: selectedAddons,
    paymentRail: { id: paymentRail.id, label: paymentRail.label, note: paymentRail.note },
    breakdown: {
      baseUsd,
      addonsUsd,
      fixedEstimateUsd,
    },
    priceRange: {
      minUsd,
      maxUsd,
    },
    estimatedDays: {
      minDays,
      maxDays,
      expressApplied: expediteFactor < 1,
    },
    milestones,
  };

  const markdownBrief = buildMarkdownBrief(context, estimate);
  const githubIssueUrl = buildGitHubIssueUrl(context, estimate, markdownBrief);

  return {
    ok: true,
    estimate,
    markdownBrief,
    githubIssueUrl,
  };
}

/**
 * Generate a clean Markdown scope brief ready for GitHub, Upwork, Contra, or Slack.
 */
export function buildMarkdownBrief(context, estimate) {
  const addonLines =
    estimate.addons.length > 0
      ? estimate.addons.map((a) => `- [x] ${a.label} (+$${a.priceUsd.toLocaleString('en-US')})`).join('\n')
      : '- [ ] None selected (Core sprint scope)';

  const milestoneLines = estimate.milestones
    .map(
      (m) =>
        `${m.stage}. **${m.percent}% ($${m.amountUsd.toLocaleString('en-US')} USD)** — ${m.title}`
    )
    .join('\n');

  const clientBlock = [
    context.name ? `- **Client:** ${context.name}` : null,
    context.organization ? `- **Company / Team:** ${context.organization}` : null,
    context.contactHandle ? `- **Preferred Handle / Reply Channel:** ${context.contactHandle}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const summaryBlock = context.summary
    ? context.summary
    : '_Describe your goal, target users, required integrations, and desired launch date here._';

  return [
    `# Project Scope Brief — ${estimate.track.label}`,
    '',
    'Generated via **DO AI PM Studio** (`https://hire.doaipm.com`)',
    '',
    '## Scope Configuration',
    `- **Track:** ${estimate.track.label}`,
    `- **Complexity:** ${estimate.complexity.label}`,
    `- **Estimated Fixed Quote:** $${estimate.breakdown.fixedEstimateUsd.toLocaleString('en-US')} USD (Range: $${estimate.priceRange.minUsd.toLocaleString('en-US')} – $${estimate.priceRange.maxUsd.toLocaleString('en-US')} USD)`,
    `- **Target Delivery Window:** ${estimate.estimatedDays.minDays}–${estimate.estimatedDays.maxDays} days${estimate.estimatedDays.expressApplied ? ' (48h Express Priority)' : ''}`,
    `- **Preferred Payment Rail:** ${estimate.paymentRail.label}`,
    ...(clientBlock ? ['', '## Client Details', clientBlock] : []),
    '',
    '## Selected Add-Ons',
    addonLines,
    '',
    '## Suggested 3-Stage Milestone Plan',
    milestoneLines,
    '',
    '## Project Goal & Context',
    summaryBlock,
    '',
    '---',
    'Next step: Request a free 20-minute clickable feasibility preview via https://hire.doaipm.com or https://github.com/zhitongblog',
  ].join('\n');
}

/**
 * Build a pre-filled GitHub issue URL so prospective clients can submit a structured brief with zero friction.
 */
export function buildGitHubIssueUrl(context, estimate, markdownBrief) {
  const titleParts = [
    '[Sprint Inquiry]',
    estimate.track.label,
    `($${estimate.breakdown.fixedEstimateUsd.toLocaleString('en-US')} USD est.)`,
  ];
  if (context.organization) {
    titleParts.push(`— ${context.organization}`);
  }
  const params = new URLSearchParams({
    title: titleParts.join(' '),
    body: markdownBrief,
  });
  return `${STUDIO_META.links.inquiryRepo}?${params.toString()}`;
}

/**
 * Validate a live inquiry submission to POST /api/inquiry.
 */
export function validateInquiry(rawInput) {
  if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
    return { ok: false, error: 'Inquiry body must be a JSON object.' };
  }

  const name = sanitizeText(rawInput.name, 120);
  const organization = sanitizeText(rawInput.organization, 120);
  const contactHandle = sanitizeText(rawInput.contactHandle, 160);
  const summary = sanitizeText(rawInput.summary, 2000);

  if (name.length < 2) {
    return { ok: false, error: 'Please provide your name (at least 2 characters).' };
  }
  if (contactHandle.length < 3) {
    return {
      ok: false,
      error: 'Please provide a reply handle (GitHub @username, LinkedIn/Contra URL, or work email).',
    };
  }
  if (summary.length < 10) {
    return {
      ok: false,
      error: 'Please include a short project summary (at least 10 characters).',
    };
  }

  const quoteResult = calculateEstimate({
    track: rawInput.track,
    complexity: rawInput.complexity,
    addons: rawInput.addons,
    paymentRail: rawInput.paymentRail,
    name,
    organization,
    contactHandle,
    summary,
  });

  if (!quoteResult.ok) {
    return quoteResult;
  }

  const timestamp = new Date().toISOString();
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  const inquiryId = `INQ-${timestamp.slice(0, 10).replace(/-/g, '')}-${suffix}`;

  return {
    ok: true,
    inquiryId,
    createdAt: timestamp,
    client: {
      name,
      organization: organization || null,
      contactHandle,
    },
    estimate: quoteResult.estimate,
    markdownBrief: quoteResult.markdownBrief,
    githubIssueUrl: quoteResult.githubIssueUrl,
    nextSteps: [
      'Click "Open Pre-filled GitHub Inquiry" or paste the Markdown brief into Upwork / Contra.',
      'Receive a 20-minute clickable feasibility preview & fixed-scope confirmation within 12 hours.',
      'Kick off Milestone 1 with daily GitHub PRs and live staging previews.',
    ],
  };
}
