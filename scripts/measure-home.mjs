import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';

const [buildDirectory, outputFile] = process.argv.slice(2);
if (!buildDirectory || !outputFile) {
  throw new Error('Usage: node scripts/measure-home.mjs <build-directory> <result.json>');
}

const sampleCount = 9;
const cpuThrottle = 4;
const viewport = { width: 1440, height: 900 };
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml'
};
const build = resolve(buildDirectory);
const paths = ['index.html', 'incident-tracker.svg', ...(await readdir(join(build, 'assets'))).map(file => `assets/${file}`)];
const files = new Map(await Promise.all(paths.map(async file => [
  file === 'index.html' ? '/' : `/${file}`,
  { contentType: types[extname(file)], body: gzipSync(await readFile(join(build, file))) }
])));

const server = createServer((request, response) => {
  const file = files.get(request.url);
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, {
    'Content-Type': file.contentType,
    'Content-Encoding': 'gzip',
    'Content-Length': file.body.length,
    'Cache-Control': 'no-store'
  }).end(file.body);
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const samples = [];
  for (let number = 1; number <= sampleCount; number++) {
    const context = await browser.newContext({ viewport });
    try {
      const page = await context.newPage();
      const devtools = await context.newCDPSession(page);
      await devtools.send('Emulation.setCPUThrottlingRate', { rate: cpuThrottle });
      await page.goto(origin, { waitUntil: 'load' });
      await page.getByRole('heading', { name: 'Track incidents in one place.' }).waitFor();
      await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);

      const sample = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0];
        const scripts = performance.getEntriesByType('resource').filter(resource =>
          new URL(resource.name).pathname.endsWith('.js'));
        return {
          scripts: scripts.map(script => ({
            asset: new URL(script.name).pathname,
            gzipBytes: script.encodedBodySize,
            decodedBytes: script.decodedBodySize
          })),
          firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0].startTime,
          loadEventEndMs: navigation.loadEventEnd
        };
      });
      assert.ok(sample.scripts.length > 0 && sample.scripts.every(script => script.gzipBytes > 0));
      samples.push({ number, ...sample });
    } finally {
      await context.close();
    }
  }

  const median = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
  const sumBytes = (sample, key) => sample.scripts.reduce((total, script) => total + script[key], 0);
  const result = {
    measurement: 'Cold production home-page load',
    browser: `Chrome ${browser.version()}`,
    sampleCount, cpuThrottle, viewport,
    caching: 'Fresh browser context per load and Cache-Control: no-store',
    transport: 'Same local HTTP server configuration with gzip and no network throttling',
    medians: {
      initialGzipJavaScriptBytes: median(samples.map(sample => sumBytes(sample, 'gzipBytes'))),
      initialDecodedJavaScriptBytes: median(samples.map(sample => sumBytes(sample, 'decodedBytes'))),
      firstContentfulPaintMs: median(samples.map(sample => sample.firstContentfulPaintMs)),
      loadEventEndMs: median(samples.map(sample => sample.loadEventEndMs))
    },
    samples
  };
  await writeFile(outputFile, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result.medians, null, 2));
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
