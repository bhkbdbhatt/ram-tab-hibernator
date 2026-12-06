function $(id) { return document.getElementById(id); }

function formatTime(iso) {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Never';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

async function send(type, payload = {}) {
  return chrome.runtime.sendMessage({ type, ...payload });
}

function renderLog(log) {
  const list = $('log');
  const empty = $('emptyLog');
  list.innerHTML = '';
  const items = Array.isArray(log) ? log.filter((e) => e && e.action === 'discarded').slice(0, 8) : [];
  empty.style.display = items.length ? 'none' : 'block';
  for (const entry of items) {
    const li = document.createElement('li');
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = entry.title || entry.hostname || 'Tab';
    const meta = document.createElement('span');
    meta.className = 'meta';
    const host = entry.hostname ? ` - ${entry.hostname}` : '';
    meta.textContent = `${formatDateTime(entry.at)}${host}`;
    li.appendChild(title);
    li.appendChild(meta);
    list.appendChild(li);
  }
}

async function refresh() {
  const res = await send('GET_STATE');
  if (!res?.ok) {
    $('status').textContent = 'Could not load status.';
    return;
  }
  const { settings, stats, log } = res.state;
  $('enabled').checked = !!settings.enabled;
  $('hibernatedToday').textContent = String(stats?.hibernatedToday ?? 0);
  $('lastAction').textContent = formatTime(stats?.lastAction);
  renderLog(log);
}

async function onCalmNow() {
  const btn = $('calmNow');
  const status = $('status');
  btn.disabled = true;
  status.textContent = 'Checking inactive console tabs...';
  try {
    const res = await send('CALM_NOW');
    if (!res?.ok) throw new Error(res?.error || 'Failed');
    const { discarded, skipped, reason } = res.result || {};
    if (reason === 'disabled') {
      status.textContent = 'Tab Calm is off. Turn it on to hibernate tabs.';
    } else {
      status.textContent = `Hibernated ${discarded || 0} tab(s). Skipped ${skipped || 0}.`;
    }
    await refresh();
  } catch (err) {
    status.textContent = 'Could not calm tabs. Try again.';
    console.error(err);
  } finally {
    btn.disabled = false;
  }
}

async function onToggle() {
  const enabled = $('enabled').checked;
  const status = $('status');
  const res = await send('GET_STATE');
  if (!res?.ok) return;
  const next = { ...res.state.settings, enabled };
  const saved = await send('SET_SETTINGS', { settings: next });
  status.textContent = saved?.ok ? (enabled ? 'Auto-hibernation is on.' : 'Auto-hibernation is off.') : 'Could not save setting.';
}

document.addEventListener('DOMContentLoaded', () => {
  $('calmNow').addEventListener('click', onCalmNow);
  $('enabled').addEventListener('change', onToggle);
  $('openOptions').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
  refresh().catch((err) => {
    $('status').textContent = 'Could not load status.';
    console.error(err);
  });
});
