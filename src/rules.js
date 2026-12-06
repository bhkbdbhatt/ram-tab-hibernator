// Pure rule logic for Tab Calm. No Chrome APIs here (testable in Node).

export const DEFAULT_SETTINGS = {
  enabled: true,
  inactivityMinutes: 15,
  presets: {
    consoles: true
  },
  neverDiscard: [
    'mail.google.com',
    'meet.google.com',
    'docs.google.com'
  ]
};

export const CONSOLE_PRESET_DOMAINS = [
  'console.cloud.google.com',
  'console.aws.amazon.com',
  'portal.azure.com',
  'atlassian.net',
  'github.com',
  'grafana.com'
];

export function normalizeDomain(value) {
  if (typeof value !== 'string') return '';
  let v = value.trim().toLowerCase();
  if (!v) return '';
  v = v.replace(/^[a-z]+:\/\//, '');
  v = v.split('/')[0].split('?')[0].split('#')[0];
  v = v.replace(/:\d+$/, '');
  v = v.replace(/^\./, '');
  return v;
}

export function domainMatches(hostname, ruleDomain) {
  const host = normalizeDomain(hostname);
  const rule = normalizeDomain(ruleDomain);
  if (!host || !rule) return false;
  return host === rule || host.endsWith('.' + rule);
}

export function getHostname(url) {
  if (typeof url !== 'string' || !url) return '';
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

export function isDiscardableUrl(url) {
  if (typeof url !== 'string' || !url) return false;
  const lower = url.toLowerCase();
  const blockedPrefixes = [
    'chrome://',
    'edge://',
    'about:',
    'chrome-extension://',
    'extension://',
    'moz-extension://',
    'devtools://',
    'file://',
    'view-source:'
  ];
  return !blockedPrefixes.some((p) => lower.startsWith(p));
}

export function matchesAnyDomain(hostname, domains) {
  if (!Array.isArray(domains)) return false;
  return domains.some((d) => domainMatches(hostname, d));
}

export function getEffectiveNeverDiscard(settings) {
  const base = Array.isArray(settings?.neverDiscard) ? settings.neverDiscard : [];
  return base.map(normalizeDomain).filter(Boolean);
}

export function shouldDiscardTab(tab, settings, nowMs = Date.now()) {
  const s = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  if (!s.enabled) return { discard: false, reason: 'disabled' };
  if (!tab || typeof tab !== 'object') return { discard: false, reason: 'no-tab' };
  if (tab.discarded) return { discard: false, reason: 'already-discarded' };
  if (tab.active) return { discard: false, reason: 'active' };
  if (tab.pinned) return { discard: false, reason: 'pinned' };
  if (tab.audible) return { discard: false, reason: 'audible' };
  if (tab.status === 'loading') return { discard: false, reason: 'loading' };
  if (!isDiscardableUrl(tab.url)) return { discard: false, reason: 'unsupported-url' };

  const hostname = getHostname(tab.url);
  if (!hostname) return { discard: false, reason: 'no-hostname' };

  const never = getEffectiveNeverDiscard(s);
  if (matchesAnyDomain(hostname, never)) return { discard: false, reason: 'never-discard' };

  const presetDomains = s.presets?.consoles ? CONSOLE_PRESET_DOMAINS : [];
  const isPresetMatch = matchesAnyDomain(hostname, presetDomains);
  // MVP: only auto-discard known console preset domains (safe, explicit wedge).
  if (!isPresetMatch) return { discard: false, reason: 'not-in-preset' };

  const lastAccessed = typeof tab.lastAccessed === 'number' ? tab.lastAccessed : null;
  if (lastAccessed === null) return { discard: false, reason: 'no-last-accessed' };
  const inactiveMs = Math.max(1, Number(s.inactivityMinutes) || DEFAULT_SETTINGS.inactivityMinutes) * 60 * 1000;
  if (nowMs - lastAccessed < inactiveMs) return { discard: false, reason: 'recently-active' };

  return { discard: true, reason: 'inactive-console-tab', hostname };
}

export function formatReason(reason) {
  const map = {
    'inactive-console-tab': 'Inactive console tab',
    'never-discard': 'Protected domain',
    'pinned': 'Pinned',
    'audible': 'Playing audio',
    'active': 'Active tab',
    'recently-active': 'Recently active',
    'not-in-preset': 'Not in preset'
  };
  return map[reason] || reason;
}
