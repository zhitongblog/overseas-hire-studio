/**
 * Responsive Silicon-Valley-Grade Studio UI Renderer
 * Obsidian Slate (#080D16) + Electric Cyan (#38BDF8) + Emerald (#10B981)
 * Zero external runtime dependencies.
 */

import {
  STUDIO_META,
  PACKAGES,
  TRACKS,
  COMPLEXITIES,
  ADDONS,
  PAYMENT_RAILS,
  PORTFOLIO_FILTERS,
  PORTFOLIO_ITEMS,
  calculateEstimate,
} from './estimator.js';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

export const CLIENT_SCRIPT = `(function () {
  var cfg = window.__STUDIO_CONFIG__;
  if (!cfg) return;

  var state = {
    track: 'forge-mcp',
    complexity: 'focused',
    addons: ['test-ci'],
    paymentRail: 'escrow',
    name: '',
    organization: '',
    contactHandle: '',
    summary: ''
  };

  function fmtUsd(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function round50(n) {
    return Math.round(n / 50) * 50;
  }

  function computeLocal() {
    var track = cfg.tracks[state.track];
    var comp = cfg.complexities[state.complexity];
    var rail = cfg.paymentRails[state.paymentRail];
    var baseUsd = Math.round(track.baseUsd * comp.priceMultiplier);
    var addonsUsd = 0;
    var extraDays = 0;
    var expedite = 1;
    var selectedAddons = [];

    for (var i = 0; i < state.addons.length; i++) {
      var addon = cfg.addons[state.addons[i]];
      if (!addon) continue;
      addonsUsd += addon.priceUsd;
      extraDays += addon.deltaDays;
      if (addon.expediteFactor) {
        expedite = Math.min(expedite, addon.expediteFactor);
      }
      selectedAddons.push(addon);
    }

    var fixedUsd = baseUsd + addonsUsd;
    var minUsd = Math.min(fixedUsd, Math.max(500, round50(fixedUsd * 0.9)));
    var maxUsd = Math.max(fixedUsd, round50(fixedUsd * 1.15));
    var rawDays = (track.baseDays * comp.daysMultiplier + extraDays) * expedite;
    var minDays = Math.max(2, Math.floor(rawDays));
    var maxDays = Math.max(minDays + 1, Math.ceil(rawDays * 1.25));

    var s1 = Math.round(fixedUsd * 0.4);
    var s2 = Math.round(fixedUsd * 0.4);
    var s3 = fixedUsd - s1 - s2;

    var milestones = [
      { stage: 1, pct: 40, usd: s1, title: 'Architecture Spec, Repo Bootstrap & Clickable Preview' },
      { stage: 2, pct: 40, usd: s2, title: 'Core Build, Automated Tests & Live Staging URL' },
      { stage: 3, pct: 20, usd: s3, title: 'Final QA, Custom Domain Handoff & Full IP Transfer' }
    ];

    var addonLines = selectedAddons.length
      ? selectedAddons.map(function (a) { return '- [x] ' + a.label + ' (+' + fmtUsd(a.priceUsd) + ')'; }).join('\\n')
      : '- [ ] None selected (Core sprint scope)';

    var mLines = milestones.map(function (m) {
      return m.stage + '. **' + m.pct + '% (' + fmtUsd(m.usd) + ' USD)** — ' + m.title;
    }).join('\\n');

    var clientLines = [];
    if (state.name.trim()) clientLines.push('- **Client:** ' + state.name.trim());
    if (state.organization.trim()) clientLines.push('- **Company / Team:** ' + state.organization.trim());
    if (state.contactHandle.trim()) clientLines.push('- **Preferred Handle / Reply Channel:** ' + state.contactHandle.trim());

    var briefParts = [
      '# Project Scope Brief — ' + track.label,
      '',
      'Generated via **DO AI PM Studio** (\`https://hire.doaipm.com\`)',
      '',
      '## Scope Configuration',
      '- **Track:** ' + track.label,
      '- **Complexity:** ' + comp.label,
      '- **Estimated Fixed Quote:** ' + fmtUsd(fixedUsd) + ' USD (Range: ' + fmtUsd(minUsd) + ' – ' + fmtUsd(maxUsd) + ' USD)',
      '- **Target Delivery Window:** ' + minDays + '–' + maxDays + ' days' + (expedite < 1 ? ' (48h Express Priority)' : ''),
      '- **Preferred Payment Rail:** ' + rail.label
    ];

    if (clientLines.length) {
      briefParts.push('', '## Client Details');
      for (var c = 0; c < clientLines.length; c++) briefParts.push(clientLines[c]);
    }

    briefParts.push(
      '',
      '## Selected Add-Ons',
      addonLines,
      '',
      '## Suggested 3-Stage Milestone Plan',
      mLines,
      '',
      '## Project Goal & Context',
      state.summary.trim() || '_Describe your goal, target users, required integrations, and desired launch date here._',
      '',
      '---',
      'Next step: Request a free 20-minute clickable feasibility preview via https://hire.doaipm.com or https://github.com/zhitongblog'
    );

    var brief = briefParts.join('\\n');
    var issueTitle = '[Sprint Inquiry] ' + track.label + ' (' + fmtUsd(fixedUsd) + ' USD est.)' + (state.organization.trim() ? ' — ' + state.organization.trim() : '');
    var issueUrl = cfg.inquiryRepo + '?title=' + encodeURIComponent(issueTitle) + '&body=' + encodeURIComponent(brief);

    return {
      fixedUsd: fixedUsd,
      minUsd: minUsd,
      maxUsd: maxUsd,
      minDays: minDays,
      maxDays: maxDays,
      express: expedite < 1,
      rail: rail,
      milestones: milestones,
      brief: brief,
      issueUrl: issueUrl
    };
  }

  function renderQuote() {
    var q = computeLocal();
    var fixedEl = document.getElementById('quote-fixed');
    var rangeEl = document.getElementById('quote-range');
    var daysEl = document.getElementById('quote-days');
    var railNoteEl = document.getElementById('quote-rail-note');
    var mContainer = document.getElementById('quote-milestones');
    var briefEl = document.getElementById('brief-preview');
    var ghLink = document.getElementById('btn-github-issue');

    if (fixedEl) fixedEl.textContent = fmtUsd(q.fixedUsd) + ' USD';
    if (rangeEl) rangeEl.textContent = 'Range ' + fmtUsd(q.minUsd) + ' – ' + fmtUsd(q.maxUsd) + ' USD';
    if (daysEl) daysEl.textContent = q.minDays + '–' + q.maxDays + ' days' + (q.express ? ' · Express' : '');
    if (railNoteEl) railNoteEl.textContent = q.rail.label + ' — ' + q.rail.note;
    if (briefEl) briefEl.textContent = q.brief;
    if (ghLink) ghLink.setAttribute('href', q.issueUrl);

    if (mContainer) {
      var html = '';
      for (var i = 0; i < q.milestones.length; i++) {
        var m = q.milestones[i];
        html += '<div class="milestone-row">' +
          '<div class="milestone-meta">' +
          '<span class="milestone-pct">' + m.pct + '%</span>' +
          '<span class="milestone-title">M' + m.stage + ': ' + m.title + '</span>' +
          '</div>' +
          '<span class="milestone-amt">' + fmtUsd(m.usd) + '</span>' +
          '</div>';
      }
      mContainer.innerHTML = html;
    }

    syncActiveButtons();
  }

  function syncActiveButtons() {
    var trackBtns = document.querySelectorAll('[data-track]');
    for (var i = 0; i < trackBtns.length; i++) {
      var active = trackBtns[i].getAttribute('data-track') === state.track;
      trackBtns[i].classList.toggle('is-active', active);
      trackBtns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    var compBtns = document.querySelectorAll('[data-complexity]');
    for (var j = 0; j < compBtns.length; j++) {
      var cActive = compBtns[j].getAttribute('data-complexity') === state.complexity;
      compBtns[j].classList.toggle('is-active', cActive);
      compBtns[j].setAttribute('aria-pressed', cActive ? 'true' : 'false');
    }
    var railBtns = document.querySelectorAll('[data-rail]');
    for (var k = 0; k < railBtns.length; k++) {
      var rActive = railBtns[k].getAttribute('data-rail') === state.paymentRail;
      railBtns[k].classList.toggle('is-active', rActive);
      railBtns[k].setAttribute('aria-pressed', rActive ? 'true' : 'false');
    }
    var addonInputs = document.querySelectorAll('[data-addon]');
    for (var a = 0; a < addonInputs.length; a++) {
      var id = addonInputs[a].getAttribute('data-addon');
      var checked = state.addons.indexOf(id) !== -1;
      addonInputs[a].checked = checked;
      if (addonInputs[a].parentElement) {
        addonInputs[a].parentElement.classList.toggle('is-active', checked);
      }
    }
  }

  function bindEstimator() {
    document.addEventListener('click', function (e) {
      var trackBtn = e.target.closest('[data-track]');
      if (trackBtn) {
        state.track = trackBtn.getAttribute('data-track');
        renderQuote();
        return;
      }

      var compBtn = e.target.closest('[data-complexity]');
      if (compBtn) {
        state.complexity = compBtn.getAttribute('data-complexity');
        renderQuote();
        return;
      }

      var railBtn = e.target.closest('[data-rail]');
      if (railBtn) {
        state.paymentRail = railBtn.getAttribute('data-rail');
        renderQuote();
        return;
      }

      var pkgBtn = e.target.closest('[data-select-package]');
      if (pkgBtn) {
        state.track = pkgBtn.getAttribute('data-pkg-track') || state.track;
        state.complexity = pkgBtn.getAttribute('data-pkg-complexity') || 'focused';
        var rawAddons = pkgBtn.getAttribute('data-pkg-addons') || '';
        state.addons = rawAddons ? rawAddons.split(',').filter(Boolean) : [];
        renderQuote();
        var est = document.getElementById('estimator');
        if (est && est.scrollIntoView) {
          est.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }

      var filterBtn = e.target.closest('[data-portfolio-filter]');
      if (filterBtn) {
        var cat = filterBtn.getAttribute('data-portfolio-filter');
        var pills = document.querySelectorAll('[data-portfolio-filter]');
        for (var p = 0; p < pills.length; p++) {
          var isSel = pills[p].getAttribute('data-portfolio-filter') === cat;
          pills[p].classList.toggle('is-active', isSel);
          pills[p].setAttribute('aria-pressed', isSel ? 'true' : 'false');
        }
        var cards = document.querySelectorAll('[data-portfolio-card]');
        for (var c = 0; c < cards.length; c++) {
          var cats = (cards[c].getAttribute('data-categories') || '').split(',');
          var show = cat === 'all' || cats.indexOf(cat) !== -1;
          cards[c].style.display = show ? '' : 'none';
        }
      }
    });

    document.addEventListener('change', function (e) {
      if (e.target && e.target.hasAttribute('data-addon')) {
        var id = e.target.getAttribute('data-addon');
        var idx = state.addons.indexOf(id);
        if (e.target.checked && idx === -1) {
          state.addons.push(id);
        } else if (!e.target.checked && idx !== -1) {
          state.addons.splice(idx, 1);
        }
        renderQuote();
      }
    });

    var fieldMap = {
      'field-name': 'name',
      'field-org': 'organization',
      'field-handle': 'contactHandle',
      'field-summary': 'summary'
    };

    Object.keys(fieldMap).forEach(function (elId) {
      var el = document.getElementById(elId);
      if (!el) return;
      el.addEventListener('input', function () {
        state[fieldMap[elId]] = el.value;
        renderQuote();
      });
    });

    var copyBtn = document.getElementById('btn-copy-brief');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var brief = computeLocal().brief;
        var orig = copyBtn.textContent;
        function done(msg) {
          copyBtn.textContent = msg;
          setTimeout(function () { copyBtn.textContent = orig; }, 2200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(brief).then(function () {
            done('Copied Markdown Brief ✓');
          }).catch(function () {
            done('Select & Copy Below');
          });
        } else {
          done('Select & Copy Below');
        }
      });
    }

    var inquiryForm = document.getElementById('inquiry-form');
    var statusBox = document.getElementById('inquiry-status');
    if (inquiryForm && statusBox) {
      inquiryForm.addEventListener('submit', function (e) {
        e.preventDefault();
        statusBox.className = 'status-box is-visible';
        statusBox.textContent = 'Validating scope brief via Edge Worker (/api/inquiry)...';

        fetch('/api/inquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        })
          .then(function (res) {
            return res.json().then(function (data) {
              return { status: res.status, data: data };
            });
          })
          .then(function (result) {
            if (!result.data || !result.data.ok) {
              statusBox.className = 'status-box is-visible is-error';
              statusBox.textContent = (result.data && result.data.error) || 'Please fill in your name, reply handle, and project summary (10+ chars).';
              return;
            }
            statusBox.className = 'status-box is-visible is-success';
            statusBox.innerHTML =
              '<strong>Scope Receipt ' + result.data.inquiryId + ' Generated</strong><br>' +
              'Fixed Estimate: ' + fmtUsd(result.data.estimate.breakdown.fixedEstimateUsd) + ' USD (' +
              result.data.estimate.estimatedDays.minDays + '–' + result.data.estimate.estimatedDays.maxDays + ' days). ' +
              'Copy the Markdown brief or click <strong>Open Pre-filled GitHub Inquiry</strong> to lock your 20-minute free preview.';
          })
          .catch(function () {
            statusBox.className = 'status-box is-visible is-error';
            statusBox.textContent = 'Network error reaching /api/inquiry. You can still copy the Markdown brief directly.';
          });
      });
    }
  }

  renderQuote();
  bindEstimator();
})();`;

export function renderPage() {
  const initialQuote = calculateEstimate({
    track: 'forge-mcp',
    complexity: 'focused',
    addons: ['test-ci'],
    paymentRail: 'escrow',
  });

  const clientConfig = {
    tracks: TRACKS,
    complexities: COMPLEXITIES,
    addons: ADDONS,
    paymentRails: PAYMENT_RAILS,
    inquiryRepo: STUDIO_META.links.inquiryRepo,
  };

  const packagesHtml = PACKAGES.map((pkg) => {
    const deliverables = pkg.deliverables
      .map((item) => `<li><span class="check-dot" aria-hidden="true">✓</span><span>${escapeHtml(item)}</span></li>`)
      .join('');
    return `
      <article class="card package-card${pkg.popular ? ' is-popular' : ''}">
        <div class="pkg-top">
          <span class="pkg-badge${pkg.popular ? ' is-emerald' : ''}">${escapeHtml(pkg.badge)}</span>
          <h3>${escapeHtml(pkg.name)}</h3>
          <div class="pkg-price-row">
            <span class="pkg-price">${escapeHtml(pkg.priceLabel)}</span>
            <span class="pkg-note">${escapeHtml(pkg.priceNote)}</span>
          </div>
          <p class="pkg-summary">${escapeHtml(pkg.summary)}</p>
        </div>
        <ul class="pkg-list">${deliverables}</ul>
        <div class="pkg-footer">
          <div class="pkg-milestone">Billing: <strong>${escapeHtml(pkg.milestoneSummary)}</strong></div>
          <a
            href="${escapeHtml(pkg.contraUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn ${pkg.popular ? 'btn-primary' : 'btn-outline'} btn-full"
            style="margin-bottom:8px;text-align:center;"
          >
            Book on Contra (Escrow) ↗
          </a>
          <button
            type="button"
            class="btn btn-outline btn-full"
            data-select-package="${escapeHtml(pkg.id)}"
            data-pkg-track="${escapeHtml(pkg.defaultTrack)}"
            data-pkg-complexity="${escapeHtml(pkg.defaultComplexity)}"
            data-pkg-addons="${escapeHtml(pkg.defaultAddons.join(','))}"
          >
            Customize in Estimator →
          </button>
        </div>
      </article>
    `;
  }).join('');

  const trackButtonsHtml = Object.values(TRACKS)
    .map(
      (t) => `
      <button type="button" class="choice-pill${t.id === 'forge-mcp' ? ' is-active' : ''}" data-track="${escapeHtml(t.id)}" aria-pressed="${t.id === 'forge-mcp' ? 'true' : 'false'}">
        <span class="choice-title">${escapeHtml(t.label)}</span>
        <span class="choice-sub">From $${t.baseUsd.toLocaleString('en-US')} · ~${t.baseDays}d</span>
      </button>
    `
    )
    .join('');

  const complexityButtonsHtml = Object.values(COMPLEXITIES)
    .map(
      (c) => `
      <button type="button" class="choice-pill${c.id === 'focused' ? ' is-active' : ''}" data-complexity="${escapeHtml(c.id)}" aria-pressed="${c.id === 'focused' ? 'true' : 'false'}">
        <span class="choice-title">${escapeHtml(c.label)}</span>
        <span class="choice-sub">${escapeHtml(c.description)}</span>
      </button>
    `
    )
    .join('');

  const addonChecksHtml = Object.values(ADDONS)
    .map(
      (a) => `
      <label class="addon-card${a.id === 'test-ci' ? ' is-active' : ''}">
        <input type="checkbox" data-addon="${escapeHtml(a.id)}"${a.id === 'test-ci' ? ' checked' : ''} />
        <span class="addon-body">
          <span class="addon-head">
            <span class="addon-name">${escapeHtml(a.label)}</span>
            <span class="addon-price">+$${a.priceUsd.toLocaleString('en-US')}</span>
          </span>
          <span class="addon-desc">${escapeHtml(a.description)}</span>
        </span>
      </label>
    `
    )
    .join('');

  const railButtonsHtml = Object.values(PAYMENT_RAILS)
    .map(
      (r) => `
      <button type="button" class="rail-pill${r.id === 'escrow' ? ' is-active' : ''}" data-rail="${escapeHtml(r.id)}" aria-pressed="${r.id === 'escrow' ? 'true' : 'false'}">
        ${escapeHtml(r.label)}
      </button>
    `
    )
    .join('');

  const filterPillsHtml = PORTFOLIO_FILTERS.map(
    (f) => `
      <button type="button" class="filter-pill${f.id === 'all' ? ' is-active' : ''}" data-portfolio-filter="${escapeHtml(f.id)}" aria-pressed="${f.id === 'all' ? 'true' : 'false'}">
        ${escapeHtml(f.label)}
      </button>
    `
  ).join('');

  const portfolioCardsHtml = PORTFOLIO_ITEMS.map((item) => {
    const tagsHtml = item.metrics.map((m) => `<span class="tag">${escapeHtml(m)}</span>`).join('');
    const linksHtml = item.links
      .map(
        (link) =>
          `<a class="proof-link kind-${escapeHtml(link.kind)}" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`
      )
      .join('');
    return `
      <article class="card portfolio-card" data-portfolio-card="${escapeHtml(item.id)}" data-categories="${escapeHtml(item.categories.join(','))}">
        <div class="portfolio-top">
          <div class="portfolio-sub">${escapeHtml(item.subtitle)}</div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.highlight)}</p>
        </div>
        <div class="tag-row">${tagsHtml}</div>
        <div class="proof-links">${linksHtml}</div>
      </article>
    `;
  }).join('');

  const initMilestonesHtml = initialQuote.estimate.milestones
    .map(
      (m) => `
      <div class="milestone-row">
        <div class="milestone-meta">
          <span class="milestone-pct">${m.percent}%</span>
          <span class="milestone-title">M${m.stage}: ${escapeHtml(m.title)}</span>
        </div>
        <span class="milestone-amt">$${m.amountUsd.toLocaleString('en-US')}</span>
      </div>
    `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>DO AI PM Studio · Ship Production AI Agents, Atlassian Forge/MCP & Edge MVPs in 72 Hours</title>
  <meta name="description" content="Independent AI Systems, Atlassian Forge/MCP & Edge MVP Engineer (Xiangdong Li · @zhitongblog). Fixed-scope USD sprints, zero-bloat architecture, automated test suites, and verifiable live demos." />
  <meta property="og:title" content="DO AI PM Studio · Ship Production AI Agents & Forge/MCP Apps in 72 Hours" />
  <meta property="og:description" content="Fixed-scope USD engineering sprints for US/EU/global teams: AI Web MVPs, Atlassian Forge + Rovo/MCP apps, and custom Rust/TypeScript MCP servers." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://hire.doaipm.com" />
  <style>
    :root {
      --bg: #080D16;
      --bg-elevated: #0E1626;
      --bg-card: rgba(15, 23, 42, 0.78);
      --border: rgba(148, 163, 184, 0.16);
      --border-strong: rgba(56, 189, 248, 0.42);
      --text: #F1F5F9;
      --text-muted: #94A3B8;
      --cyan: #38BDF8;
      --cyan-soft: rgba(56, 189, 248, 0.14);
      --emerald: #10B981;
      --emerald-soft: rgba(16, 185, 129, 0.14);
      --danger: #F87171;
      --radius: 16px;
      --radius-sm: 10px;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      --sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif;
    }

    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: var(--sans);
      background:
        radial-gradient(900px 520px at 14% -8%, rgba(56, 189, 248, 0.14), transparent 62%),
        radial-gradient(760px 460px at 88% 6%, rgba(16, 185, 129, 0.11), transparent 58%),
        var(--bg);
      color: var(--text);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }

    .container {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 0 24px;
    }

    /* Header */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(14px);
      background: rgba(8, 13, 22, 0.84);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      height: 68px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      color: var(--text);
      letter-spacing: -0.02em;
    }
    .brand:hover { text-decoration: none; }
    .brand-mark {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, var(--cyan), var(--emerald));
      color: #04101B;
      font-family: var(--mono);
      font-weight: 800;
      font-size: 13px;
    }
    .brand-sub {
      font-size: 12px;
      color: var(--text-muted);
      font-family: var(--mono);
      font-weight: 500;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 22px;
      font-size: 14px;
    }
    .nav-links a { color: var(--text-muted); font-weight: 500; }
    .nav-links a:hover { color: var(--text); text-decoration: none; }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 11px 18px;
      border-radius: var(--radius-sm);
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      text-decoration: none !important;
    }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary {
      background: linear-gradient(135deg, #38BDF8, #0EA5E9);
      color: #04121E;
      box-shadow: 0 8px 26px rgba(56, 189, 248, 0.25);
    }
    .btn-emerald {
      background: linear-gradient(135deg, #10B981, #059669);
      color: #031510;
      box-shadow: 0 8px 26px rgba(16, 185, 129, 0.22);
    }
    .btn-outline {
      background: rgba(15, 23, 42, 0.7);
      border-color: var(--border);
      color: var(--text);
    }
    .btn-outline:hover { border-color: var(--cyan); }
    .btn-full { width: 100%; }

    /* Hero */
    .hero {
      padding: 72px 0 44px;
    }
    .availability-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      border-radius: 999px;
      background: var(--emerald-soft);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #6EE7B7;
      font-size: 13px;
      font-weight: 600;
      font-family: var(--mono);
      margin-bottom: 22px;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: var(--emerald);
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.25);
    }
    .hero h1 {
      margin: 0 0 18px;
      font-size: clamp(32px, 5vw, 54px);
      line-height: 1.09;
      letter-spacing: -0.03em;
      max-width: 960px;
    }
    .hero h1 .accent {
      background: linear-gradient(90deg, #38BDF8, #34D399);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .hero-sub {
      max-width: 780px;
      font-size: 18px;
      color: var(--text-muted);
      margin: 0 0 28px;
    }
    .hero-sub strong { color: var(--text); font-weight: 600; }
    .hero-ctas {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 36px;
    }
    .metrics-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    .metric-tile {
      padding: 16px 18px;
      border-radius: var(--radius-sm);
      background: var(--bg-card);
      border: 1px solid var(--border);
    }
    .metric-value {
      font-family: var(--mono);
      font-size: 16px;
      font-weight: 700;
      color: var(--cyan);
      margin-bottom: 4px;
    }
    .metric-label {
      font-size: 13px;
      color: var(--text-muted);
    }

    /* Sections */
    section { padding: 56px 0; }
    .section-head {
      margin-bottom: 28px;
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
    }
    .eyebrow {
      font-family: var(--mono);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--cyan);
      margin-bottom: 8px;
      display: block;
    }
    .section-head h2 {
      margin: 0;
      font-size: clamp(24px, 3.2vw, 34px);
      letter-spacing: -0.025em;
      line-height: 1.18;
    }
    .section-desc {
      margin: 8px 0 0;
      color: var(--text-muted);
      max-width: 680px;
      font-size: 15px;
    }

    /* Cards & Packages */
    .card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
    }
    .packages-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
    }
    .package-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
    }
    .package-card.is-popular {
      border-color: rgba(16, 185, 129, 0.55);
      box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.25), 0 18px 46px rgba(2, 6, 23, 0.55);
    }
    .pkg-badge {
      display: inline-block;
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--cyan-soft);
      color: var(--cyan);
      margin-bottom: 14px;
    }
    .pkg-badge.is-emerald {
      background: var(--emerald-soft);
      color: #6EE7B7;
    }
    .package-card h3 {
      margin: 0 0 12px;
      font-size: 20px;
      line-height: 1.28;
    }
    .pkg-price-row {
      display: flex;
      align-items: baseline;
      gap: 10px;
      margin-bottom: 12px;
    }
    .pkg-price {
      font-size: 32px;
      font-weight: 800;
      font-family: var(--mono);
      letter-spacing: -0.03em;
    }
    .pkg-note {
      font-size: 13px;
      color: var(--text-muted);
    }
    .pkg-summary {
      font-size: 14px;
      color: var(--text-muted);
      margin: 0 0 18px;
    }
    .pkg-list {
      list-style: none;
      padding: 0;
      margin: 0 0 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 14px;
    }
    .pkg-list li {
      display: flex;
      gap: 9px;
      align-items: flex-start;
    }
    .check-dot {
      color: var(--emerald);
      font-weight: 800;
      flex-shrink: 0;
    }
    .pkg-milestone {
      font-size: 12px;
      color: var(--text-muted);
      font-family: var(--mono);
      margin-bottom: 14px;
    }
    .pkg-milestone strong { color: var(--text); }

    .advisory-bar {
      margin-top: 20px;
      padding: 18px 22px;
      border-radius: var(--radius);
      background: rgba(14, 22, 38, 0.86);
      border: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      font-size: 14px;
    }
    .advisory-bar strong { color: var(--cyan); font-family: var(--mono); }

    /* Estimator */
    .estimator-grid {
      display: grid;
      grid-template-columns: 1.2fr 0.95fr;
      gap: 22px;
      align-items: start;
    }
    .group-label {
      font-family: var(--mono);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      margin: 0 0 10px;
      display: block;
    }
    .form-block { margin-bottom: 22px; }
    .choice-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .choice-grid.cols-3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .choice-pill {
      text-align: left;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      background: rgba(8, 13, 22, 0.72);
      border: 1px solid var(--border);
      color: var(--text);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .choice-pill:hover { border-color: rgba(56, 189, 248, 0.45); }
    .choice-pill.is-active {
      border-color: var(--cyan);
      background: rgba(56, 189, 248, 0.12);
    }
    .choice-title { font-size: 14px; font-weight: 600; }
    .choice-sub { font-size: 12px; color: var(--text-muted); line-height: 1.35; }

    .addons-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .addon-card {
      display: flex;
      gap: 10px;
      align-items: flex-start;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      background: rgba(8, 13, 22, 0.72);
      border: 1px solid var(--border);
      cursor: pointer;
    }
    .addon-card.is-active {
      border-color: var(--emerald);
      background: rgba(16, 185, 129, 0.1);
    }
    .addon-card input {
      margin-top: 3px;
      accent-color: var(--emerald);
      flex-shrink: 0;
    }
    .addon-body { display: flex; flex-direction: column; gap: 3px; width: 100%; }
    .addon-head { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; font-weight: 600; }
    .addon-price { color: #6EE7B7; font-family: var(--mono); }
    .addon-desc { font-size: 12px; color: var(--text-muted); line-height: 1.35; }

    .rails-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .rail-pill {
      padding: 9px 14px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: rgba(8, 13, 22, 0.72);
      color: var(--text-muted);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .rail-pill.is-active {
      border-color: var(--cyan);
      background: var(--cyan-soft);
      color: var(--text);
    }

    .input-row {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 10px;
    }
    .text-input, .text-area {
      width: 100%;
      padding: 11px 13px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: rgba(8, 13, 22, 0.84);
      color: var(--text);
      font-family: var(--sans);
      font-size: 14px;
    }
    .text-input:focus, .text-area:focus {
      outline: none;
      border-color: var(--cyan);
    }
    .text-area { min-height: 84px; resize: vertical; }

    /* Sticky Quote Panel */
    .quote-panel {
      position: sticky;
      top: 86px;
      border-color: var(--border-strong);
      box-shadow: 0 16px 42px rgba(2, 6, 23, 0.55);
    }
    .quote-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 16px;
    }
    .quote-figure {
      font-size: 34px;
      font-weight: 800;
      font-family: var(--mono);
      letter-spacing: -0.03em;
      color: var(--cyan);
      line-height: 1.1;
    }
    .quote-range {
      font-size: 13px;
      color: var(--text-muted);
      font-family: var(--mono);
      margin-top: 4px;
    }
    .days-badge {
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--emerald-soft);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #6EE7B7;
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
    }
    .milestones-box {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 14px;
    }
    .milestone-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 8px;
      background: rgba(8, 13, 22, 0.65);
      border: 1px solid var(--border);
      font-size: 13px;
    }
    .milestone-meta { display: flex; align-items: center; gap: 8px; }
    .milestone-pct {
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      color: var(--cyan);
      background: var(--cyan-soft);
      padding: 2px 6px;
      border-radius: 6px;
    }
    .milestone-amt {
      font-family: var(--mono);
      font-weight: 700;
      white-space: nowrap;
    }
    .rail-note {
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 14px;
    }
    .brief-pre {
      margin: 0 0 14px;
      padding: 12px;
      border-radius: 10px;
      background: #050911;
      border: 1px solid var(--border);
      font-family: var(--mono);
      font-size: 11.5px;
      line-height: 1.5;
      color: #CBD5E1;
      max-height: 210px;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .quote-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 10px;
    }
    .status-box {
      display: none;
      margin-top: 12px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      font-size: 13px;
      border: 1px solid var(--border);
      background: rgba(8, 13, 22, 0.82);
    }
    .status-box.is-visible { display: block; }
    .status-box.is-success {
      border-color: rgba(16, 185, 129, 0.5);
      background: rgba(16, 185, 129, 0.12);
      color: #D1FAE5;
    }
    .status-box.is-error {
      border-color: rgba(248, 113, 113, 0.5);
      background: rgba(248, 113, 113, 0.12);
      color: #FEE2E2;
    }

    /* Portfolio */
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .filter-pill {
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: rgba(15, 23, 42, 0.7);
      color: var(--text-muted);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .filter-pill.is-active {
      border-color: var(--cyan);
      background: var(--cyan-soft);
      color: var(--text);
    }
    .portfolio-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }
    .portfolio-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
    }
    .portfolio-sub {
      font-family: var(--mono);
      font-size: 11.5px;
      color: var(--cyan);
      margin-bottom: 6px;
    }
    .portfolio-card h3 {
      margin: 0 0 8px;
      font-size: 18px;
      line-height: 1.28;
    }
    .portfolio-card p {
      margin: 0;
      font-size: 14px;
      color: var(--text-muted);
    }
    .tag-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .tag {
      font-family: var(--mono);
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 6px;
      background: rgba(148, 163, 184, 0.1);
      color: #CBD5E1;
    }
    .proof-links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid var(--border);
    }
    .proof-link {
      font-size: 12.5px;
      font-weight: 600;
      padding: 6px 10px;
      border-radius: 8px;
      background: rgba(56, 189, 248, 0.1);
      color: var(--cyan);
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .proof-link.kind-video {
      background: rgba(16, 185, 129, 0.1);
      color: #6EE7B7;
      border-color: rgba(16, 185, 129, 0.28);
    }
    .proof-link:hover { text-decoration: none; border-color: var(--cyan); }

    /* Process */
    .process-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }
    .step-num {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      color: var(--emerald);
      margin-bottom: 10px;
      display: inline-block;
    }
    .process-card h3 {
      margin: 0 0 8px;
      font-size: 16px;
    }
    .process-card p {
      margin: 0;
      font-size: 13.5px;
      color: var(--text-muted);
    }

    /* Footer */
    footer {
      border-top: 1px solid var(--border);
      padding: 36px 0 48px;
      color: var(--text-muted);
      font-size: 13.5px;
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }
    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      font-family: var(--mono);
      font-size: 12.5px;
    }

    @media (max-width: 980px) {
      .packages-grid, .portfolio-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .estimator-grid { grid-template-columns: 1fr; }
      .quote-panel { position: static; }
      .metrics-strip, .process-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .nav-links { display: none; }
      .packages-grid, .portfolio-grid, .choice-grid, .choice-grid.cols-3, .addons-grid, .input-row, .quote-actions, .metrics-strip, .process-grid {
        grid-template-columns: 1fr;
      }
      .hero { padding-top: 44px; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="#top" class="brand">
        <span class="brand-mark">AI</span>
        <span>
          DO AI PM Studio
          <span class="brand-sub">· @zhitongblog</span>
        </span>
      </a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#packages">Packages</a>
        <a href="#estimator">Quote Calculator</a>
        <a href="#portfolio">Shipped Proof</a>
        <a href="#process">How We Work</a>
      </nav>
      <a href="#estimator" class="btn btn-primary">Scope a Sprint</a>
    </div>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container">
        <div class="availability-pill">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>🟢 ${escapeHtml(STUDIO_META.availability)}</span>
        </div>
        <h1>
          Ship Production <span class="accent">AI Agents, Atlassian Forge/MCP Apps &amp; Edge MVPs</span> in 72 Hours
        </h1>
        <p class="hero-sub">
          <strong>Xiangdong Li (@zhitongblog)</strong> — Independent AI Systems, Atlassian Forge/MCP &amp; Edge MVP Engineer.
          Zero-bloat engineering, automated test suites, and verifiable live demos — delivered async for US/EU/global teams with daily GitHub PRs and Loom walkthroughs.
        </p>
        <div class="hero-ctas">
          <a href="#estimator" class="btn btn-primary">Calculate Instant USD Quote</a>
          <a href="#portfolio" class="btn btn-outline">Inspect 6 Live Shipped Apps</a>
          <a href="${escapeHtml(STUDIO_META.links.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">GitHub @zhitongblog ↗</a>
        </div>
        <div class="metrics-strip">
          <div class="metric-tile">
            <div class="metric-value">6+ Live Production Apps</div>
            <div class="metric-label">Public URLs, repos &amp; video demos</div>
          </div>
          <div class="metric-tile">
            <div class="metric-value">4 Atlassian Forge / MCP Systems</div>
            <div class="metric-label">UI Kit 2, rovo:agent &amp; rovo:mcp</div>
          </div>
          <div class="metric-tile">
            <div class="metric-value">Zero-Dependency Edge</div>
            <div class="metric-label">Pure ES2022 Workers (&lt;25ms TTFB)</div>
          </div>
          <div class="metric-tile">
            <div class="metric-value">100% Automated Tests</div>
            <div class="metric-label">Deterministic CI &amp; fail-closed gates</div>
          </div>
        </div>
      </div>
    </section>

    <section id="packages">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">01 · Productized Fixed-Scope Sprints</span>
            <h2>Transparent USD Pricing. Zero Scope Creep.</h2>
            <p class="section-desc">
              Pick a fixed-scope sprint with clear deliverables and milestone billing via Upwork/Contra Escrow, Wise/Payoneer USD Invoice, or GitHub Sponsors.
            </p>
          </div>
        </div>
        <div class="packages-grid">
          ${packagesHtml}
        </div>
        <div class="advisory-bar">
          <div>
            <strong>Hourly Advisory / Rapid Prototype / GitHub PR Sprint:</strong>
            &nbsp;$65/hr or $450/day dedicated sprint — ideal for unblocking Atlassian Forge lint errors, MCP protocol bridges, or urgent bug-fix PRs.
          </div>
          <a href="#estimator" class="btn btn-outline">Build Custom Brief →</a>
        </div>
      </div>
    </section>

    <section id="estimator">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">02 · Interactive Scope &amp; Instant USD Quote</span>
            <h2>Project Scope Calculator &amp; Brief Generator</h2>
            <p class="section-desc">
              Configure your track, complexity, add-ons, and payment rail. Copy a formatted Markdown scope brief or open a pre-filled GitHub inquiry in one click.
            </p>
          </div>
        </div>

        <div class="estimator-grid">
          <form id="inquiry-form" class="card" novalidate>
            <div class="form-block">
              <span class="group-label">1. Project Track</span>
              <div class="choice-grid">
                ${trackButtonsHtml}
              </div>
            </div>

            <div class="form-block">
              <span class="group-label">2. Scope Complexity</span>
              <div class="choice-grid cols-3">
                ${complexityButtonsHtml}
              </div>
            </div>

            <div class="form-block">
              <span class="group-label">3. Engineering Add-Ons</span>
              <div class="addons-grid">
                ${addonChecksHtml}
              </div>
            </div>

            <div class="form-block">
              <span class="group-label">4. Preferred Payment Rail</span>
              <div class="rails-row">
                ${railButtonsHtml}
              </div>
            </div>

            <div class="form-block" style="margin-bottom: 14px;">
              <span class="group-label">5. Optional Inquiry Context (Included in Brief &amp; Live Receipt)</span>
              <div class="input-row">
                <input id="field-name" class="text-input" type="text" placeholder="Your name (e.g. Alex Rivera)" autocomplete="name" />
                <input id="field-org" class="text-input" type="text" placeholder="Company / Team (optional)" autocomplete="organization" />
              </div>
              <div style="margin-bottom: 10px;">
                <input id="field-handle" class="text-input" type="text" placeholder="Reply handle (GitHub @user, Contra/Upwork profile, or work email)" />
              </div>
              <textarea id="field-summary" class="text-area" placeholder="What are we shipping? Mention target stack (Jira/Confluence, Cloudflare Workers, Rust/TS MCP) and desired launch date..."></textarea>
            </div>

            <button type="submit" class="btn btn-emerald btn-full">Generate Live Edge Receipt (/api/inquiry)</button>
            <div id="inquiry-status" class="status-box" role="status" aria-live="polite"></div>
          </form>

          <aside class="card quote-panel" aria-label="Live Quote Summary">
            <div class="quote-top">
              <div>
                <span class="group-label" style="margin-bottom: 4px;">Estimated Fixed USD Quote</span>
                <div id="quote-fixed" class="quote-figure">$${initialQuote.estimate.breakdown.fixedEstimateUsd.toLocaleString('en-US')} USD</div>
                <div id="quote-range" class="quote-range">Range $${initialQuote.estimate.priceRange.minUsd.toLocaleString('en-US')} – $${initialQuote.estimate.priceRange.maxUsd.toLocaleString('en-US')} USD</div>
              </div>
              <span id="quote-days" class="days-badge">${initialQuote.estimate.estimatedDays.minDays}–${initialQuote.estimate.estimatedDays.maxDays} days</span>
            </div>

            <span class="group-label">Suggested 3-Stage Milestone Plan</span>
            <div id="quote-milestones" class="milestones-box">
              ${initMilestonesHtml}
            </div>

            <div id="quote-rail-note" class="rail-note">${escapeHtml(initialQuote.estimate.paymentRail.label)} — ${escapeHtml(initialQuote.estimate.paymentRail.note)}</div>

            <span class="group-label">Copyable Markdown Project Brief</span>
            <pre id="brief-preview" class="brief-pre">${escapeHtml(initialQuote.markdownBrief)}</pre>

            <div class="quote-actions">
              <button type="button" id="btn-copy-brief" class="btn btn-primary">Copy Markdown Brief</button>
              <a id="btn-github-issue" class="btn btn-outline" href="${escapeHtml(initialQuote.githubIssueUrl)}" target="_blank" rel="noopener noreferrer">Open GitHub Inquiry ↗</a>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section id="portfolio">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">03 · Verifiable Proof-of-Work</span>
            <h2>Live Shipped Production Systems</h2>
            <p class="section-desc">
              Every project below is real, inspectable, and backed by live URLs, Devpost submissions, GitHub repos, or recorded walkthroughs.
            </p>
          </div>
          <div class="filter-bar" role="group" aria-label="Filter shipped work">
            ${filterPillsHtml}
          </div>
        </div>
        <div class="portfolio-grid">
          ${portfolioCardsHtml}
        </div>
      </div>
    </section>

    <section id="process">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">04 · De-Risked Async Delivery</span>
            <h2>Built for US &amp; EU Timezones Without Meeting Bloat</h2>
            <p class="section-desc">
              You see working code early and often — daily GitHub pull requests, live Cloudflare staging URLs, and crisp Loom summaries.
            </p>
          </div>
        </div>
        <div class="process-grid">
          <div class="card process-card">
            <span class="step-num">STEP 01</span>
            <h3>20-Min Free Clickable Preview</h3>
            <p>Share your scope brief and receive a feasibility breakdown or miniature working preview before committing a dollar.</p>
          </div>
          <div class="card process-card">
            <span class="step-num">STEP 02</span>
            <h3>Fixed-Scope Spec &amp; Deposit</h3>
            <p>Lock acceptance criteria, test checklist, and milestone schedule via Contra (0% fee), Upwork Escrow, or Wise/Payoneer.</p>
          </div>
          <div class="card process-card">
            <span class="step-num">STEP 03</span>
            <h3>Daily GitHub PR &amp; Live Staging</h3>
            <p>Every 24 hours you get a clean PR, automated test pass report, and a live preview link you can test on your own schedule.</p>
          </div>
          <div class="card process-card">
            <span class="step-num">STEP 04</span>
            <h3>Full Source &amp; IP Ownership</h3>
            <p>Zero vendor lock-in. Final handoff transfers 100% repository ownership (MIT or Client Exclusive IP) plus deployment runbook.</p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-inner">
      <div>
        <strong>DO AI PM Studio · Xiangdong Li (@zhitongblog)</strong><br />
        Zero-dependency Cloudflare Edge Worker · Global TTFB &lt;25ms · Privacy-safe inquiry flow
      </div>
      <div class="footer-links">
        <a href="${escapeHtml(STUDIO_META.links.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href="${escapeHtml(STUDIO_META.links.devpost)}" target="_blank" rel="noopener noreferrer">Devpost ↗</a>
        <a href="${escapeHtml(STUDIO_META.links.website)}" target="_blank" rel="noopener noreferrer">doaipm.com ↗</a>
        <a href="/api/health">/api/health</a>
        <a href="/api/portfolio">/api/portfolio</a>
      </div>
    </div>
  </footer>

  <script>window.__STUDIO_CONFIG__ = ${safeJsonForScript(clientConfig)};</script>
  <script>${CLIENT_SCRIPT}</script>
</body>
</html>`;
}
