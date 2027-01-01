import { timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import express from 'express';
import { chromium } from 'playwright';
import { validatePublicUrl } from './url-safety.js';
import { WCAG_TAGS } from './wcag-tags.js';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const app = express();
const port = Number(process.env.PORT ?? 4001);
const scanToken = process.env.SCANNER_TOKEN ?? '';
const requestLimit = Number(process.env.MAX_SCAN_REQUESTS ?? 80);
const scanLimit = Number(process.env.MAX_CONCURRENT_SCANS ?? 2);
const navigationTimeoutMs = Number(process.env.NAVIGATION_TIMEOUT_MS ?? 25000);
let activeScans = 0;

if (scanToken.length < 32) {
  throw new Error('SCANNER_TOKEN must be set to a random value of at least 32 characters.');
}

app.disable('x-powered-by');
app.use(express.json({ limit: '16kb', strict: true }));

function authorized(request) {
  const [scheme, value] = (request.headers.authorization ?? '').split(' ', 2);
  if (scheme !== 'Bearer' || !value) return false;
  const supplied = Buffer.from(value);
  const expected = Buffer.from(scanToken);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

app.get('/healthz', (_request, response) => {
  response.json({ status: 'ok' });
});

app.post('/scan', async (request, response) => {
  if (!authorized(request)) {
    response.status(401).json({ error: 'Unauthorized.' });
    return;
  }
  if (activeScans >= scanLimit) {
    response.status(429).json({ error: 'Scanner is at capacity. Try again shortly.' });
    return;
  }

  const target = String(request.body?.wcagTarget ?? 'AA').toUpperCase();
  if (!['A', 'AA', 'AAA'].includes(target)) {
    response.status(400).json({ error: 'Choose WCAG level A, AA, or AAA.' });
    return;
  }

  activeScans += 1;
  try {
    let targetUrl;
    try {
      targetUrl = await validatePublicUrl(request.body?.url);
    } catch (error) {
      response.status(400).json({ error: error.message });
      return;
    }
    const result = await scanPage(targetUrl, target);
    response.json(result);
  } catch (error) {
    console.error('Scan failed:', error instanceof Error ? error.message : 'Unknown scan failure');
    response.status(502).json({
      error: 'The target page could not be scanned. It may be unreachable or block automated access.',
    });
  } finally {
    activeScans -= 1;
  }
});

async function scanPage(targetUrl, target) {
  const startedAt = Date.now();
  const browser = await chromium.launch({
    headless: true,
    args: ['--disable-dev-shm-usage', '--disable-background-networking'],
  });

  try {
    const context = await browser.newContext({
      acceptDownloads: false,
      javaScriptEnabled: true,
      serviceWorkers: 'block',
      viewport: { width: 1365, height: 900 },
    });
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(navigationTimeoutMs);
    page.setDefaultTimeout(10000);
    let requestCount = 0;

    await page.route('**/*', async (route) => {
      const request = route.request();
      const requestUrl = request.url();
      if (/^(data|blob):/i.test(requestUrl)) {
        await route.continue();
        return;
      }
      if (request.resourceType() === 'media' || request.resourceType() === 'font') {
        await route.abort();
        return;
      }
      requestCount += 1;
      if (requestCount > requestLimit) {
        await route.abort('blockedbyclient');
        return;
      }
      try {
        await validatePublicUrl(requestUrl);
        await route.continue();
      } catch {
        await route.abort('blockedbyclient');
      }
    });

    const response = await page.goto(targetUrl.href, {
      waitUntil: 'domcontentloaded',
      timeout: navigationTimeoutMs,
    });
    if (!response || response.status() >= 400) {
      throw new Error(`Target returned HTTP ${response?.status() ?? "no response"}.`);
    }
    await page.addScriptTag({ content: axeSource });

    const results = await page.evaluate(async (tags) => {
      return window.axe.run(document, {
        runOnly: { type: 'tag', values: tags },
      });
    }, WCAG_TAGS[target]);

    return {
      pageTitle: (await page.title()).slice(0, 500),
      durationMs: Date.now() - startedAt,
      passes: results.passes,
      incomplete: results.incomplete,
      violations: results.violations.slice(0, 100).map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        description: violation.description,
        helpUrl: violation.helpUrl,
        tags: violation.tags,
        nodes: violation.nodes.slice(0, 500).map((node) => ({
          target: node.target,
          html: node.html.slice(0, 8000),
          failureSummary: (node.failureSummary ?? '').slice(0, 8000),
        })),
      })),
    };
  } finally {
    await browser.close();
  }
}

const server = createServer(app);
server.requestTimeout = 55000;
server.headersTimeout = 60000;
server.listen(port, '0.0.0.0', () => {
  console.log(`AccessCheck scanner listening on port ${port}`);
});

function stop() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
