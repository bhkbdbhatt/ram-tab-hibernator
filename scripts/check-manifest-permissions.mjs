#!/usr/bin/env node
// Fails on disallowed/risky extension permissions. Exit 0=ok, 1=violation, 2=unreadable.
import { readFileSync } from 'node:fs';

const file = process.argv[2] || 'manifest.json';
const ALL_URLS = '<' + 'all_urls>';
const STAR_ALL_HTTP = '*://' + '*/';
const STAR_ALL_HTTPS = 'https://' + '*/';
const STAR_ALL_FILE = 'file://' + '*/';
const DISALLOWED_PERMISSIONS = new Set([
  ALL_URLS,
  'debugger',
  'proxy',
  'webRequestBlocking',
  'clipboardRead'
]);
const DISALLOWED_HOST_PATTERNS = [
  new RegExp('^\\*://\\*/'),
  /^http:\/\/\*\//,
  /^https:\/\/\*\//,
  /^file:\/\/\*\//,
  new RegExp('^' + ALL_URLS.replace(/[<>]/g, (c) => '\\' + c) + '$')
];
const ALLOWED_PERMISSIONS = new Set(['tabs', 'storage', 'alarms', 'offscreen', 'contextMenus']);

function isDisallowedHost(p) {
  return typeof p === 'string' && DISALLOWED_HOST_PATTERNS.some((re) => re.test(p));
}

try {
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  if (manifest.manifest_version !== 3) {
    console.error('manifest-check: manifest_version must be 3');
    process.exit(1);
  }
  const permissions = Array.isArray(manifest.permissions) ? manifest.permissions : [];
  const hostPermissions = Array.isArray(manifest.host_permissions) ? manifest.host_permissions : [];
  const optionalHost = Array.isArray(manifest.optional_host_permissions) ? manifest.optional_host_permissions : [];
  const findings = [];

  for (const p of permissions) {
    if (DISALLOWED_PERMISSIONS.has(p) || isDisallowedHost(p)) findings.push(`disallowed permission: ${p}`);
    else if (!ALLOWED_PERMISSIONS.has(p)) findings.push(`review-needed permission: ${p}`);
  }
  for (const p of [...hostPermissions, ...optionalHost]) {
    if (isDisallowedHost(p)) findings.push(`disallowed host permission: ${p}`);
    else findings.push(`review-needed host permission: ${p}`);
  }

  const csp = manifest.content_security_policy?.extension_pages || manifest.content_security_policy;
  if (typeof csp === 'string' && /unsafe-eval|wasm-unsafe-eval|http:/.test(csp)) {
    findings.push('risky content_security_policy');
  }

  const blocking = findings.filter((f) => f.startsWith('disallowed') || f.startsWith('risky'));
  const review = findings.filter((f) => f.startsWith('review-needed'));

  if (review.length) {
    console.log('manifest-check: review-needed items:');
    for (const f of review) console.log(`  - ${f}`);
  }
  if (blocking.length) {
    console.error(`manifest-check: ${blocking.length} blocking finding(s):`);
    for (const f of blocking) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`manifest-check: ok (permissions: ${permissions.join(', ') || 'none'})`);
  process.exit(0);
} catch (err) {
  console.error('manifest-check: unreadable or invalid manifest');
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(2);
}
