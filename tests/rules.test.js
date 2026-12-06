import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  CONSOLE_PRESET_DOMAINS,
  normalizeDomain,
  domainMatches,
  getHostname,
  isDiscardableUrl,
  shouldDiscardTab
} from '../src/rules.js';

const NOW = Date.parse('2026-12-06T12:00:00Z');
const OLD = NOW - 30 * 60 * 1000;
const RECENT = NOW - 2 * 60 * 1000;

function baseTab(overrides = {}) {
  return {
    id: 1,
    url: 'https://console.cloud.google.com/home/dashboard',
    active: false,
    pinned: false,
    audible: false,
    discarded: false,
    status: 'complete',
    lastAccessed: OLD,
    title: 'GCP Console',
    ...overrides
  };
}

test('normalizeDomain strips protocol/path/port/case', () => {
  assert.equal(normalizeDomain('https://Console.AWS.Amazon.com:443/foo?q=1'), 'console.aws.amazon.com');
  assert.equal(normalizeDomain(' .grafana.com/ '), 'grafana.com');
});

test('domainMatches supports exact and subdomains', () => {
  assert.equal(domainMatches('console.cloud.google.com', 'console.cloud.google.com'), true);
  assert.equal(domainMatches('subdomain.atlassian.net', 'atlassian.net'), true);
  assert.equal(domainMatches('evilgithub.com', 'github.com'), false);
});

test('getHostname parses valid http(s) urls only', () => {
  assert.equal(getHostname('https://github.com/org/repo'), 'github.com');
  assert.equal(getHostname('chrome://extensions'), 'extensions');
  assert.equal(getHostname('not a url'), '');
});

test('isDiscardableUrl blocks internal/extension urls', () => {
  assert.equal(isDiscardableUrl('https://console.cloud.google.com/'), true);
  assert.equal(isDiscardableUrl('chrome://extensions/'), false);
  assert.equal(isDiscardableUrl('edge://settings/'), false);
  assert.equal(isDiscardableUrl('chrome-extension://abc/index.html'), false);
  assert.equal(isDiscardableUrl('file:///C:/notes.txt'), false);
});

test('console preset contains expected DevOps domains', () => {
  for (const domain of ['console.cloud.google.com', 'console.aws.amazon.com', 'portal.azure.com', 'atlassian.net', 'github.com', 'grafana.com']) {
    assert.ok(CONSOLE_PRESET_DOMAINS.includes(domain));
  }
});

test('discards inactive console tab', () => {
  const result = shouldDiscardTab(baseTab(), DEFAULT_SETTINGS, NOW);
  assert.deepEqual(result, { discard: true, reason: 'inactive-console-tab', hostname: 'console.cloud.google.com' });
});

test('does not discard when disabled', () => {
  const result = shouldDiscardTab(baseTab(), { ...DEFAULT_SETTINGS, enabled: false }, NOW);
  assert.equal(result.discard, false);
  assert.equal(result.reason, 'disabled');
});

test('never discards active, pinned, audible, or already discarded tabs', () => {
  assert.equal(shouldDiscardTab(baseTab({ active: true }), DEFAULT_SETTINGS, NOW).reason, 'active');
  assert.equal(shouldDiscardTab(baseTab({ pinned: true }), DEFAULT_SETTINGS, NOW).reason, 'pinned');
  assert.equal(shouldDiscardTab(baseTab({ audible: true }), DEFAULT_SETTINGS, NOW).reason, 'audible');
  assert.equal(shouldDiscardTab(baseTab({ discarded: true }), DEFAULT_SETTINGS, NOW).reason, 'already-discarded');
});

test('never discards protected domains', () => {
  const gmail = baseTab({ url: 'https://mail.google.com/mail/u/0/#inbox', title: 'Gmail' });
  const meet = baseTab({ url: 'https://meet.google.com/abc-defg-hij', title: 'Meet' });
  assert.equal(shouldDiscardTab(gmail, DEFAULT_SETTINGS, NOW).reason, 'never-discard');
  assert.equal(shouldDiscardTab(meet, DEFAULT_SETTINGS, NOW).reason, 'never-discard');
});

test('does not discard non-preset domains', () => {
  const tab = baseTab({ url: 'https://news.ycombinator.com/', title: 'HN' });
  const result = shouldDiscardTab(tab, DEFAULT_SETTINGS, NOW);
  assert.equal(result.discard, false);
  assert.equal(result.reason, 'not-in-preset');
});

test('does not discard recently active console tab', () => {
  const tab = baseTab({ lastAccessed: RECENT });
  const result = shouldDiscardTab(tab, DEFAULT_SETTINGS, NOW);
  assert.equal(result.discard, false);
  assert.equal(result.reason, 'recently-active');
});

test('does not discard unsupported/internal URLs', () => {
  const tab = baseTab({ url: 'chrome://extensions/' });
  const result = shouldDiscardTab(tab, DEFAULT_SETTINGS, NOW);
  assert.equal(result.discard, false);
  assert.equal(result.reason, 'unsupported-url');
});

test('does not discard when lastAccessed is missing', () => {
  const tab = baseTab({ lastAccessed: undefined });
  const result = shouldDiscardTab(tab, DEFAULT_SETTINGS, NOW);
  assert.equal(result.discard, false);
  assert.equal(result.reason, 'no-last-accessed');
});
