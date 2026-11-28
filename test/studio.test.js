import test from 'node:test';
import assert from 'node:assert/strict';

import {
  TRACKS,
  COMPLEXITIES,
  ADDONS,
  PAYMENT_RAILS,
  PORTFOLIO_ITEMS,
  calculateEstimate,
  validateInquiry,
} from '../src/estimator.js';
import { CLIENT_SCRIPT } from '../src/ui.js';
import worker from '../worker/index.js';

test('calculateEstimate computes accurate math across all tracks and complexities', () => {
  for (const trackId of Object.keys(TRACKS)) {
    for (const complexityId of Object.keys(COMPLEXITIES)) {
      const result = calculateEstimate({
        track: trackId,
        complexity: complexityId,
        addons: [],
        paymentRail: 'escrow',
      });
      assert.equal(result.ok, true, `Expected ok for ${trackId}/${complexityId}`);
      const expectedBase = Math.round(TRACKS[trackId].baseUsd * COMPLEXITIES[complexityId].priceMultiplier);
      assert.equal(result.estimate.breakdown.baseUsd, expectedBase);
      assert.equal(result.estimate.breakdown.addonsUsd, 0);
      assert.equal(result.estimate.breakdown.fixedEstimateUsd, expectedBase);
      assert.ok(result.estimate.priceRange.minUsd <= expectedBase);
      assert.ok(result.estimate.priceRange.maxUsd >= expectedBase);
      assert.ok(result.estimate.estimatedDays.minDays >= 2);
      assert.ok(result.estimate.estimatedDays.maxDays > result.estimate.estimatedDays.minDays);

      const milestoneTotal = result.estimate.milestones.reduce((acc, m) => acc + m.amountUsd, 0);
      assert.equal(milestoneTotal, expectedBase, '3-stage milestones must sum exactly to fixedEstimateUsd');
    }
  }
});

test('calculateEstimate applies add-ons, deduplication, and 48h express schedule compression', () => {
  const standard = calculateEstimate({
    track: 'forge-mcp',
    complexity: 'production',
    addons: ['test-ci', 'edge-deploy', 'demo-video'],
    paymentRail: 'invoice',
  });
  assert.equal(standard.ok, true);
  // Base: 2400 * 1.45 = 3480; Add-ons: 250 + 200 + 300 = 750 => 4230
  assert.equal(standard.estimate.breakdown.baseUsd, 3480);
  assert.equal(standard.estimate.breakdown.addonsUsd, 750);
  assert.equal(standard.estimate.breakdown.fixedEstimateUsd, 4230);
  assert.equal(standard.estimate.estimatedDays.expressApplied, false);

  const express = calculateEstimate({
    track: 'forge-mcp',
    complexity: 'production',
    addons: ['test-ci', 'test-ci', 'edge-deploy', 'demo-video', 'express-48h'],
    paymentRail: 'github',
  });
  assert.equal(express.ok, true);
  assert.equal(express.estimate.addons.length, 4, 'Duplicate add-ons must be deduplicated');
  assert.equal(express.estimate.breakdown.fixedEstimateUsd, 4230 + ADDONS['express-48h'].priceUsd);
  assert.equal(express.estimate.estimatedDays.expressApplied, true);
  assert.ok(
    express.estimate.estimatedDays.minDays < standard.estimate.estimatedDays.minDays,
    'Express add-on must compress delivery window'
  );
  assert.match(express.markdownBrief, /48h Express Priority/);
  assert.match(express.githubIssueUrl, /^https:\/\/github\.com\/zhitongblog\/overseas-hire-studio\/issues\/new\?/);
});

test('calculateEstimate and validateInquiry reject invalid inputs cleanly', () => {
  assert.equal(calculateEstimate(null).ok, false);
  assert.equal(calculateEstimate([]).ok, false);
  assert.equal(calculateEstimate({ track: 'non-existent' }).ok, false);
  assert.equal(calculateEstimate({ track: 'ai-mvp', complexity: 'mega' }).ok, false);
  assert.equal(calculateEstimate({ track: 'ai-mvp', paymentRail: 'crypto-only' }).ok, false);
  assert.equal(calculateEstimate({ track: 'ai-mvp', addons: 'test-ci' }).ok, false);
  assert.equal(calculateEstimate({ track: 'ai-mvp', addons: ['unknown-addon'] }).ok, false);

  assert.equal(validateInquiry(null).ok, false);
  assert.equal(
    validateInquiry({ name: 'A', contactHandle: '@alex', summary: 'Build a Jira Forge app' }).ok,
    false
  );
  assert.equal(
    validateInquiry({ name: 'Alex', contactHandle: 'a', summary: 'Build a Jira Forge app' }).ok,
    false
  );
  assert.equal(
    validateInquiry({ name: 'Alex', contactHandle: '@alex', summary: 'Too short' }).ok,
    false
  );
});

test('Worker GET / renders complete landing page with real proof links and valid inline JS', async () => {
  const res = await worker.fetch(new Request('https://hire.doaipm.com/', { method: 'GET' }));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /text\/html/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');

  const html = await res.text();
  assert.match(html, /Ship Production/);
  assert.match(html, /Available for 2 Fixed-Scope Sprints/);
  assert.match(html, /\$1,200/);
  assert.match(html, /\$2,400/);
  assert.match(html, /\$3,800\+/);
  assert.match(html, /\$65\/hr/);
  assert.match(html, /https:\/\/github\.com\/zhitongblog/);
  assert.match(html, /https:\/\/devpost\.com\/lixd220/);
  assert.match(html, /https:\/\/doaipm\.com\//);

  // Verify all 6 shipped portfolio items and their real URLs are present
  assert.equal(PORTFOLIO_ITEMS.length, 6);
  for (const item of PORTFOLIO_ITEMS) {
    assert.ok(html.includes(item.title), `Missing portfolio title: ${item.title}`);
    for (const link of item.links) {
      assert.ok(html.includes(link.url), `Missing portfolio link: ${link.url}`);
    }
  }

  // Verify no Lorem ipsum and no hardcoded personal phone or personal email patterns
  assert.doesNotMatch(html, /lorem ipsum/i);
  assert.doesNotMatch(html, /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/);
  assert.doesNotMatch(html, /[a-z0-9._%+-]+@(gmail|qq|163|outlook|hotmail)\./i);

  // Validate inline browser JS syntax using new Function on BOTH exported CLIENT_SCRIPT and extracted <script> blocks
  assert.doesNotThrow(() => new Function(CLIENT_SCRIPT), 'CLIENT_SCRIPT must have valid JS syntax');

  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scriptMatches.length >= 2, 'Expected config script and interactive client script in HTML');
  for (const match of scriptMatches) {
    assert.doesNotThrow(
      () => new Function(match[1]),
      'Every inline <script> block in rendered HTML must parse cleanly via new Function'
    );
  }
});

test('Worker API routes (/api/health, /api/portfolio, /api/estimate, /api/inquiry) work end-to-end', async () => {
  // Health
  const healthRes = await worker.fetch(new Request('https://hire.doaipm.com/api/health'));
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.service, 'overseas-hire-studio');
  assert.equal(health.dependencies, 0);

  // Portfolio all & filtered
  const allPortfolioRes = await worker.fetch(new Request('https://hire.doaipm.com/api/portfolio'));
  assert.equal(allPortfolioRes.status, 200);
  const allPortfolio = await allPortfolioRes.json();
  assert.equal(allPortfolio.count, 6);
  assert.equal(allPortfolio.packages.length, 3);

  const forgeRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/portfolio?category=forge-mcp')
  );
  const forgeData = await forgeRes.json();
  assert.equal(forgeData.count, 3);

  // POST /api/estimate valid
  const estRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/estimate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        track: 'custom-mcp',
        complexity: 'enterprise',
        addons: ['test-ci', 'edge-deploy'],
        paymentRail: 'invoice',
      }),
    })
  );
  assert.equal(estRes.status, 200);
  const estData = await estRes.json();
  assert.equal(estData.ok, true);
  // 3800 * 2.0 + 250 + 200 = 8050
  assert.equal(estData.estimate.breakdown.fixedEstimateUsd, 8050);

  // POST /api/estimate malformed JSON & invalid track
  const badJsonRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/estimate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    })
  );
  assert.equal(badJsonRes.status, 400);

  const badTrackRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/estimate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ track: 'unknown' }),
    })
  );
  assert.equal(badTrackRes.status, 400);

  // POST /api/inquiry valid
  const inqRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Chen',
        organization: 'Acme DevTools',
        contactHandle: '@jordanchen',
        summary: 'Need a Jira Cloud Forge app with Rovo MCP actions and approval gates.',
        track: 'forge-mcp',
        complexity: 'focused',
        addons: ['test-ci', 'demo-video'],
        paymentRail: 'escrow',
      }),
    })
  );
  assert.equal(inqRes.status, 201);
  const inqData = await inqRes.json();
  assert.equal(inqData.ok, true);
  assert.match(inqData.inquiryId, /^INQ-\d{8}-[A-Z0-9]{6}$/);
  assert.equal(inqData.estimate.breakdown.fixedEstimateUsd, 2950);
  assert.match(inqData.markdownBrief, /Acme DevTools/);
  assert.match(inqData.githubIssueUrl, /Acme\+DevTools|Acme%20DevTools/);

  // POST /api/inquiry invalid
  const badInqRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'J', contactHandle: '', summary: 'hi' }),
    })
  );
  assert.equal(badInqRes.status, 400);

  // OPTIONS preflight, 405 Method Not Allowed, 404 Not Found
  const optRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/estimate', { method: 'OPTIONS' })
  );
  assert.equal(optRes.status, 204);
  assert.equal(optRes.headers.get('access-control-allow-origin'), '*');

  const methodRes = await worker.fetch(
    new Request('https://hire.doaipm.com/api/inquiry', { method: 'GET' })
  );
  assert.equal(methodRes.status, 405);

  const notFoundRes = await worker.fetch(new Request('https://hire.doaipm.com/api/does-not-exist'));
  assert.equal(notFoundRes.status, 404);
});
