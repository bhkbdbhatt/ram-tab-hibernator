function $(id) { return document.getElementById(id); }

const DEFAULTS = {
  enabled: true,
  inactivityMinutes: 15,
  presets: { consoles: true },
  neverDiscard: ['mail.google.com', 'meet.google.com', 'docs.google.com']
};

function parseDomains(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function domainsToText(domains) {
  return (Array.isArray(domains) ? domains : []).join('\n');
}

async function load() {
  const res = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
  const settings = res?.ok ? { ...DEFAULTS, ...(res.state.settings || {}) } : DEFAULTS;
  $('enabled').checked = !!settings.enabled;
  $('inactivityMinutes').value = String(settings.inactivityMinutes ?? 15);
  $('presetConsoles').checked = !!settings.presets?.consoles;
  $('neverDiscard').value = domainsToText(settings.neverDiscard);
}

async function save() {
  const status = $('status');
  const inactivityMinutes = Math.max(1, Math.min(240, Number($('inactivityMinutes').value) || 15));
  const settings = {
    enabled: $('enabled').checked,
    inactivityMinutes,
    presets: { consoles: $('presetConsoles').checked },
    neverDiscard: parseDomains($('neverDiscard').value)
  };
  const res = await chrome.runtime.sendMessage({ type: 'SET_SETTINGS', settings });
  status.textContent = res?.ok ? 'Settings saved.' : 'Could not save settings.';
  if (res?.ok) {
    $('inactivityMinutes').value = String(inactivityMinutes);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  $('save').addEventListener('click', () => {
    save().catch((err) => {
      $('status').textContent = 'Could not save settings.';
      console.error(err);
    });
  });
  load().catch((err) => {
    $('status').textContent = 'Could not load settings.';
    console.error(err);
  });
});
