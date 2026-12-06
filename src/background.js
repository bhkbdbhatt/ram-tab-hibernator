import { DEFAULT_SETTINGS, shouldDiscardTab, getHostname, formatReason } from './rules.js';

const ALARM_NAME = 'tab-calm-sweep';
const SWEEP_PERIOD_MINUTES = 1;
const MAX_LOG_ENTRIES = 100;

async function getSettings() {
  const stored = await chrome.storage.local.get({ settings: DEFAULT_SETTINGS, stats: { hibernatedToday: 0, lastAction: null }, log: [] });
  return {
    settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
    stats: stored.stats || { hibernatedToday: 0, lastAction: null },
    log: Array.isArray(stored.log) ? stored.log : []
  };
}

async function saveState(patch) {
  await chrome.storage.local.set(patch);
}

async function appendLog(entry) {
  const { log } = await getSettings();
  log.unshift(entry);
  await saveState({ log: log.slice(0, MAX_LOG_ENTRIES) });
}

async function updateStats(count) {
  const { stats } = await getSettings();
  const next = {
    hibernatedToday: (stats.hibernatedToday || 0) + count,
    lastAction: new Date().toISOString()
  };
  await saveState({ stats: next });
  return next;
}

async function sweepTabs(trigger = 'alarm') {
  const { settings } = await getSettings();
  if (!settings.enabled) return { discarded: 0, skipped: 0, reason: 'disabled' };

  const tabs = await chrome.tabs.query({});
  const now = Date.now();
  let discarded = 0;
  let skipped = 0;

  for (const tab of tabs) {
    const decision = shouldDiscardTab(tab, settings, now);
    if (!decision.discard) {
      skipped += 1;
      continue;
    }
    try {
      await chrome.tabs.discard(tab.id);
      discarded += 1;
      await appendLog({
        at: new Date().toISOString(),
        action: 'discarded',
        trigger,
        tabId: tab.id,
        hostname: decision.hostname || getHostname(tab.url),
        title: typeof tab.title === 'string' ? tab.title.slice(0, 120) : '',
        reason: formatReason(decision.reason)
      });
    } catch (err) {
      await appendLog({
        at: new Date().toISOString(),
        action: 'error',
        trigger,
        tabId: tab.id,
        hostname: getHostname(tab.url),
        message: err instanceof Error ? err.message : String(err)
      });
    }
  }

  if (discarded > 0) await updateStats(discarded);
  return { discarded, skipped, trigger };
}

async function ensureAlarm() {
  const existing = await chrome.alarms.get(ALARM_NAME);
  if (!existing) {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: SWEEP_PERIOD_MINUTES });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const { settings } = await getSettings();
  await saveState({ settings: { ...DEFAULT_SETTINGS, ...settings } });
  await ensureAlarm();
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureAlarm();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    void sweepTabs('alarm');
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    if (!message || typeof message !== 'object') {
      sendResponse({ ok: false, error: 'Invalid message' });
      return;
    }
    if (message.type === 'CALM_NOW') {
      const result = await sweepTabs('manual');
      sendResponse({ ok: true, result });
      return;
    }
    if (message.type === 'GET_STATE') {
      const state = await getSettings();
      sendResponse({ ok: true, state });
      return;
    }
    if (message.type === 'SET_SETTINGS') {
      const next = { ...DEFAULT_SETTINGS, ...(message.settings || {}) };
      await saveState({ settings: next });
      sendResponse({ ok: true, settings: next });
      return;
    }
    sendResponse({ ok: false, error: 'Unknown message type' });
  })().catch((err) => {
    sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
  });
  return true;
});
