/**
 * Cloudflare Worker Entrypoint — hire.doaipm.com
 * Pure ES2022, zero external runtime dependencies.
 * Routes: /, /api/health, /api/portfolio, /api/estimate, /api/inquiry
 */

import {
  STUDIO_META,
  PACKAGES,
  PORTFOLIO_FILTERS,
  PORTFOLIO_ITEMS,
  calculateEstimate,
  validateInquiry,
} from '../src/estimator.js';
import { renderPage } from '../src/ui.js';

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
      ...CORS_HEADERS,
    },
  });
}

function htmlResponse(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      ...SECURITY_HEADERS,
    },
  });
}

async function parseJsonBody(request) {
  try {
    const text = await request.text();
    if (!text.trim()) {
      return { ok: false, error: 'Request body cannot be empty JSON.' };
    }
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, error: 'Malformed JSON body.' };
  }
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;
    const method = request.method.toUpperCase();

    if (pathname.startsWith('/api/') && method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...SECURITY_HEADERS, ...CORS_HEADERS } });
    }

    // 1. Landing Page
    if (pathname === '/' || pathname === '') {
      if (method !== 'GET' && method !== 'HEAD') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      const html = renderPage();
      if (method === 'HEAD') {
        return new Response(null, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
            ...SECURITY_HEADERS,
          },
        });
      }
      return htmlResponse(html, 200);
    }

    // 2. Health check
    if (pathname === '/api/health') {
      if (method !== 'GET') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      return jsonResponse({
        ok: true,
        status: 'healthy',
        service: 'overseas-hire-studio',
        domain: STUDIO_META.domain,
        runtime: 'cloudflare-worker-es2022',
        dependencies: 0,
        availability: STUDIO_META.availability,
        timestamp: new Date().toISOString(),
      });
    }

    // 3. Portfolio & Packages API
    if (pathname === '/api/portfolio') {
      if (method !== 'GET') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      const category = (searchParams.get('category') || 'all').trim();
      const items =
        category === 'all'
          ? PORTFOLIO_ITEMS
          : PORTFOLIO_ITEMS.filter((item) => item.categories.includes(category));
      return jsonResponse({
        ok: true,
        category,
        count: items.length,
        filters: PORTFOLIO_FILTERS,
        packages: PACKAGES,
        items,
      });
    }

    // 4. Instant Quote Estimator API
    if (pathname === '/api/estimate') {
      if (method === 'GET') {
        const addonsParam = searchParams.get('addons');
        const input = {
          track: searchParams.get('track') || 'forge-mcp',
          complexity: searchParams.get('complexity') || 'focused',
          paymentRail: searchParams.get('paymentRail') || 'escrow',
          addons: addonsParam ? addonsParam.split(',').map((s) => s.trim()).filter(Boolean) : [],
        };
        const result = calculateEstimate(input);
        return jsonResponse(result, result.ok ? 200 : 400);
      }

      if (method === 'POST') {
        const parsed = await parseJsonBody(request);
        if (!parsed.ok) {
          return jsonResponse({ ok: false, error: parsed.error }, 400);
        }
        const result = calculateEstimate(parsed.value);
        return jsonResponse(result, result.ok ? 200 : 400);
      }

      return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
    }

    // 5. Inquiry Receipt API
    if (pathname === '/api/inquiry') {
      if (method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method Not Allowed' }, 405);
      }
      const parsed = await parseJsonBody(request);
      if (!parsed.ok) {
        return jsonResponse({ ok: false, error: parsed.error }, 400);
      }
      const result = validateInquiry(parsed.value);
      return jsonResponse(result, result.ok ? 201 : 400);
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'Not Found' }, 404);
    }

    return htmlResponse(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>404 · DO AI PM Studio</title></head><body style="font-family:system-ui;background:#080D16;color:#F1F5F9;padding:48px;"><h1>404 — Route Not Found</h1><p><a href="/" style="color:#38BDF8;">Return to DO AI PM Studio (hire.doaipm.com)</a></p></body></html>`,
      404
    );
  },
};
