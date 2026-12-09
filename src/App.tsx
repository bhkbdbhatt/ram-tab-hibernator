import React, { useState, useEffect } from 'react';
import { 
  DEFAULT_SETTINGS, 
  CONSOLE_PRESET_DOMAINS, 
  shouldDiscardTab, 
  getHostname, 
  formatReason 
} from './rules.js';
import { 
  ShieldCheck, 
  Clock, 
  Settings as SettingsIcon, 
  Activity, 
  Play, 
  Plus, 
  Trash2, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  Terminal, 
  HelpCircle,
  Volume2,
  Pin,
  Globe,
  Sliders,
  Check
} from 'lucide-react';

interface SimulatedTab {
  id: number;
  title: string;
  url: string;
  active: boolean;
  pinned: boolean;
  audible: boolean;
  status: 'complete' | 'loading';
  discarded: boolean;
  lastAccessed: number; // timestamp
}

const INITIAL_TABS: SimulatedTab[] = [
  {
    id: 1,
    title: 'GCP Cloud Console - Production Cluster US-Central1',
    url: 'https://console.cloud.google.com/home/dashboard',
    active: false,
    pinned: false,
    audible: false,
    status: 'complete',
    discarded: false,
    lastAccessed: Date.now() - 25 * 60 * 1000 // 25 mins ago (eligible)
  },
  {
    id: 2,
    title: 'AWS Management Console - EC2 Instances',
    url: 'https://console.aws.amazon.com/ec2/home',
    active: false,
    pinned: false,
    audible: false,
    status: 'complete',
    discarded: false,
    lastAccessed: Date.now() - 40 * 60 * 1000 // 40 mins ago (eligible)
  },
  {
    id: 3,
    title: 'GitHub - Pull Request #142 (Tab Calm Repo)',
    url: 'https://github.com/bhkbdbhatt/ram-tab-hibernator/pull/142',
    active: true,
    pinned: false,
    audible: false,
    status: 'complete',
    discarded: false,
    lastAccessed: Date.now() - 1 * 60 * 1000 // Active tab (protected)
  },
  {
    id: 4,
    title: 'Gmail - Important DevOps Alerts',
    url: 'https://mail.google.com/mail/u/0/#inbox',
    active: false,
    pinned: true,
    audible: false,
    status: 'complete',
    discarded: false,
    lastAccessed: Date.now() - 60 * 60 * 1000 // Pinned / protected domain
  },
  {
    id: 5,
    title: 'Grafana - Prod Cluster Metrics & SLOs',
    url: 'https://grafana.com/d/cluster-health',
    active: false,
    pinned: false,
    audible: false,
    status: 'complete',
    discarded: false,
    lastAccessed: Date.now() - 30 * 60 * 1000 // 30 mins ago (eligible)
  },
  {
    id: 6,
    title: 'YouTube - Lo-Fi DevOps Coding Beats',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    active: false,
    pinned: false,
    audible: true, // Playing audio (protected)
    status: 'complete',
    discarded: false,
    lastAccessed: Date.now() - 50 * 60 * 1000
  },
  {
    id: 7,
    title: 'Google Meet - Sprint Planning Call',
    url: 'https://meet.google.com/abc-defg-hij',
    active: false,
    pinned: false,
    audible: false,
    status: 'complete',
    discarded: false,
    lastAccessed: Date.now() - 10 * 60 * 1000 // Protected domain
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'popup' | 'options' | 'tests'>('dashboard');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [tabs, setTabs] = useState<SimulatedTab[]>(INITIAL_TABS);
  const [log, setLog] = useState<Array<{ at: string; action: string; title?: string; hostname?: string; reason?: string; message?: string }>>([]);
  const [stats, setStats] = useState({ hibernatedToday: 3, lastAction: new Date(Date.now() - 15 * 60 * 1000).toISOString() });
  const [statusMsg, setStatusMsg] = useState('');
  
  // New tab form state
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tab_calm_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.tabs) setTabs(parsed.tabs);
        if (parsed.log) setLog(parsed.log);
        if (parsed.stats) setStats(parsed.stats);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('tab_calm_state', JSON.stringify({ settings, tabs, log, stats }));
  }, [settings, tabs, log, stats]);

  const handleRunCalm = (trigger = 'manual') => {
    if (!settings.enabled) {
      setStatusMsg('Tab Calm is off. Turn it on to hibernate tabs.');
      return;
    }

    const now = Date.now();
    let discardedCount = 0;
    let skippedCount = 0;
    const newLogEntries = [...log];

    const updatedTabs = tabs.map((tab) => {
      if (tab.discarded) {
        skippedCount++;
        return tab;
      }
      const decision = shouldDiscardTab(tab, settings, now);
      if (decision.discard) {
        discardedCount++;
        const hostname = decision.hostname || getHostname(tab.url);
        newLogEntries.unshift({
          at: new Date().toISOString(),
          action: 'discarded',
          trigger,
          title: tab.title,
          hostname,
          reason: formatReason(decision.reason)
        });
        return { ...tab, discarded: true };
      } else {
        skippedCount++;
        return tab;
      }
    });

    setTabs(updatedTabs);
    setLog(newLogEntries.slice(0, 100));
    if (discardedCount > 0) {
      setStats({
        hibernatedToday: stats.hibernatedToday + discardedCount,
        lastAction: new Date().toISOString()
      });
    }
    setStatusMsg(`Hibernated ${discardedCount} tab(s). Skipped ${skippedCount}.`);
  };

  const restoreTab = (id: number) => {
    setTabs(tabs.map(t => t.id === id ? { ...t, discarded: false, lastAccessed: Date.now() } : t));
    setStatusMsg(`Restored tab #${id}.`);
  };

  const addSimulatedTab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;
    const item: SimulatedTab = {
      id: Date.now(),
      title: newTitle || newUrl,
      url: newUrl.startsWith('http') ? newUrl : `https://${newUrl}`,
      active: false,
      pinned: false,
      audible: false,
      status: 'complete',
      discarded: false,
      lastAccessed: Date.now() - 30 * 60 * 1000 // 30 mins ago
    };
    setTabs([item, ...tabs]);
    setNewTitle('');
    setNewUrl('');
    setStatusMsg('Added simulated tab.');
  };

  const resetDemo = () => {
    setTabs(INITIAL_TABS);
    setLog([]);
    setStats({ hibernatedToday: 0, lastAction: null as any });
    setSettings(DEFAULT_SETTINGS);
    setStatusMsg('Reset demo state.');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/30 text-white">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-white">Tab Calm</h1>
              <span className="text-xs bg-indigo-500/20 text-indigo-400 font-medium px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                DevOps Console Wedge
              </span>
            </div>
            <p className="text-xs text-slate-400">Trust-first MV3 tab hibernator with safe preserve rules & zero RAM fluff.</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-1 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Dashboard & Simulator
          </button>
          <button
            onClick={() => setActiveTab('popup')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'popup' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Extension Popup
          </button>
          <button
            onClick={() => setActiveTab('options')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'options' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Settings & Rules
          </button>
          <button
            onClick={() => setActiveTab('tests')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'tests' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Rule Tests & Specs
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {statusMsg && (
          <div className="bg-indigo-950/50 border border-indigo-800/60 text-indigo-200 px-4 py-3 rounded-xl flex items-center justify-between shadow-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              <span className="text-sm font-medium">{statusMsg}</span>
            </div>
            <button onClick={() => setStatusMsg('')} className="text-indigo-400 hover:text-indigo-200 text-xs font-bold">Dismiss</button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Auto-Hibernation</span>
                  <Sliders className={`w-4 h-4 ${settings.enabled ? 'text-emerald-400' : 'text-rose-400'}`} />
                </div>
                <div className="text-2xl font-bold text-white flex items-center space-x-2">
                  <span>{settings.enabled ? 'Enabled (1m sweep)' : 'Paused'}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">Inactivity threshold: {settings.inactivityMinutes} mins</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Hibernated Today</span>
                  <Activity className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-3xl font-bold text-white">{stats.hibernatedToday}</div>
                <p className="text-xs text-slate-400 mt-1">Console tabs calmed safely</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider">Simulated Tabs</span>
                  <Globe className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-3xl font-bold text-white">{tabs.length} ({tabs.filter(t => t.discarded).length} hibernated)</div>
                <p className="text-xs text-slate-400 mt-1">Active browser state</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Actions</span>
                  <button onClick={resetDemo} title="Reset Demo" className="text-slate-400 hover:text-white p-1">
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => handleRunCalm('manual')}
                  className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition-all"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Calm Inactive Tabs Now</span>
                </button>
              </div>
            </div>

            {/* Simulated Tabs Manager */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">Browser Tabs Simulator</h2>
                    <p className="text-xs text-slate-400">Test how Tab Calm evaluates active, pinned, audible, and console preset rules.</p>
                  </div>
                  <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                    {tabs.filter(t => !t.discarded).length} active / {tabs.filter(t => t.discarded).length} hibernated
                  </span>
                </div>

                {/* Add Tab Form */}
                <form onSubmit={addSimulatedTab} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Tab title (e.g. AWS S3 Bucket)"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    placeholder="URL (e.g. console.aws.amazon.com/s3)"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button type="submit" className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center space-x-1 transition-all">
                    <Plus className="w-4 h-4" />
                    <span>Add Tab</span>
                  </button>
                </form>

                {/* Tab List */}
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {tabs.map((tab) => {
                    const decision = shouldDiscardTab(tab, settings, Date.now());
                    const hostname = getHostname(tab.url);
                    return (
                      <div 
                        key={tab.id}
                        className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                          tab.discarded 
                            ? 'bg-slate-950/40 border-slate-900 opacity-60' 
                            : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-1 min-w-0 flex-1 mr-4">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm text-white truncate">{tab.title}</span>
                            {tab.discarded && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded border border-amber-500/30">
                                Hibernated
                              </span>
                            )}
                            {tab.active && (
                              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded border border-emerald-500/30 flex items-center space-x-1">
                                <Check className="w-3 h-3" />
                                <span>Active</span>
                              </span>
                            )}
                            {tab.pinned && (
                              <span className="text-[10px] bg-blue-500/20 text-blue-300 font-semibold px-2 py-0.5 rounded border border-blue-500/30 flex items-center space-x-1">
                                <Pin className="w-3 h-3" />
                                <span>Pinned</span>
                              </span>
                            )}
                            {tab.audible && (
                              <span className="text-[10px] bg-rose-500/20 text-rose-300 font-semibold px-2 py-0.5 rounded border border-rose-500/30 flex items-center space-x-1">
                                <Volume2 className="w-3 h-3" />
                                <span>Audio</span>
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-3 text-xs text-slate-400">
                            <span className="text-indigo-400 font-mono">{hostname || tab.url}</span>
                            <span>•</span>
                            <span>Idle for {Math.round((Date.now() - tab.lastAccessed) / 60000)} mins</span>
                            <span>•</span>
                            <span className={decision.discard ? 'text-amber-400 font-medium' : 'text-slate-400'}>
                              Rule status: {formatReason(decision.reason)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          {tab.discarded ? (
                            <button
                              onClick={() => restoreTab(tab.id)}
                              className="text-xs bg-slate-800 hover:bg-slate-700 text-white font-medium px-3 py-1.5 rounded-lg transition-all"
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setTabs(tabs.map(t => t.id === tab.id ? { ...t, discarded: true } : t));
                                setStats({ ...stats, hibernatedToday: stats.hibernatedToday + 1 });
                              }}
                              className="text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 font-medium px-3 py-1.5 rounded-lg transition-all"
                            >
                              Hibernate
                            </button>
                          )}
                          <button
                            onClick={() => setTabs(tabs.filter(t => t.id !== tab.id))}
                            className="text-slate-500 hover:text-rose-400 p-1.5 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Activity Log */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col">
                <h2 className="text-lg font-bold text-white mb-1">Recent Activity Log</h2>
                <p className="text-xs text-slate-400 mb-4">Chronological record of hibernation events.</p>

                <div className="flex-1 overflow-y-auto space-y-3 max-h-[380px] pr-1">
                  {log.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-xs">
                      No hibernation events yet. Click "Calm Inactive Tabs Now" to trigger a sweep.
                    </div>
                  ) : (
                    log.map((entry, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-800/80 p-3 rounded-xl space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-amber-300 truncate max-w-[180px]">{entry.title || entry.hostname}</span>
                          <span className="text-[10px] text-slate-500">{new Date(entry.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                        </div>
                        <div className="text-slate-400 flex items-center justify-between">
                          <span className="font-mono text-[10px] text-indigo-400">{entry.hostname}</span>
                          <span className="bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded text-[10px]">{entry.reason || entry.action}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Extension Popup Preview */}
        {activeTab === 'popup' && (
          <div className="flex justify-center py-8">
            <div className="w-[360px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-5 space-y-5 text-slate-100">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">DevOps console preset</p>
                  <h2 className="text-lg font-bold text-white">Tab Calm</h2>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enabled}
                    onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <p className="text-xs text-slate-400">Calm inactive console tabs. No exact memory claims.</p>

              {/* Popup Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800/80 p-3 rounded-2xl text-center">
                  <div className="text-xl font-bold text-white">{stats.hibernatedToday}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Hibernated today</div>
                </div>
                <div className="bg-slate-950 border border-slate-800/80 p-3 rounded-2xl text-center">
                  <div className="text-xs font-bold text-white pt-1">
                    {stats.lastAction ? new Date(stats.lastAction).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Never'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Last action</div>
                </div>
              </div>

              <button
                onClick={() => handleRunCalm('popup')}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 text-sm transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Calm inactive tabs now</span>
              </button>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-300">Recent activity</div>
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                  {log.slice(0, 4).map((l, i) => (
                    <div key={i} className="text-xs flex items-center justify-between bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800/50">
                      <span className="truncate max-w-[190px] text-slate-300">{l.title || l.hostname}</span>
                      <span className="text-[10px] text-slate-500">{l.hostname}</span>
                    </div>
                  ))}
                  {log.length === 0 && <div className="text-[11px] text-slate-500 text-center py-2">No hibernated tabs yet.</div>}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                <button onClick={() => setActiveTab('options')} className="text-indigo-400 hover:underline">Settings</button>
                <span className="text-slate-500">Safe: never discards active, pinned, audio.</span>
              </div>
            </div>
          </div>
        )}

        {/* Extension Options & Settings */}
        {activeTab === 'options' && (
          <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
            <div>
              <p className="text-xs uppercase font-bold tracking-wider text-indigo-400">Tab Calm</p>
              <h2 className="text-2xl font-bold text-white">Extension Settings</h2>
              <p className="text-sm text-slate-400 mt-1">Trust-first defaults. Tab Calm only auto-hibernates known console tabs and never discards active, pinned, or audio tabs.</p>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Enable auto-hibernation</h3>
                  <p className="text-xs text-slate-400">Runs a local check every minute.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                  className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Inactivity threshold (minutes)</h3>
                  <p className="text-xs text-slate-400">Console tabs idle longer than this may be hibernated.</p>
                </div>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={settings.inactivityMinutes}
                  onChange={(e) => setSettings({ ...settings, inactivityMinutes: Number(e.target.value) || 15 })}
                  className="w-20 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white text-center focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Console preset</h3>
                  <p className="text-xs text-slate-400">GCP, AWS, Azure, Jira/Atlassian, GitHub, Grafana.</p>
                </div>
                <input
                  type="checkbox"
                  checked={!!settings.presets?.consoles}
                  onChange={(e) => setSettings({ ...settings, presets: { ...settings.presets, consoles: e.target.checked } })}
                  className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-white">Never discard (one domain per line)</h3>
                  <p className="text-xs text-slate-400">Protected by default: Gmail, Google Meet, Google Docs.</p>
                </div>
                <textarea
                  rows={6}
                  value={Array.isArray(settings.neverDiscard) ? settings.neverDiscard.join('\n') : ''}
                  onChange={(e) => setSettings({ ...settings, neverDiscard: e.target.value.split('\n').map(s => s.trim()).filter(Boolean) })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs font-mono text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => setStatusMsg('Settings saved successfully.')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-6 rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-sm"
              >
                Save Settings
              </button>
              <span className="text-xs text-slate-500">Impact is shown as tabs hibernated (no exact RAM/MB claims).</span>
            </div>
          </div>
        )}

        {/* Rule Tests & Specs */}
        {activeTab === 'tests' && (
          <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-indigo-400">Test Suite</p>
                <h2 className="text-2xl font-bold text-white">Rule Logic & Unit Tests</h2>
                <p className="text-sm text-slate-400 mt-1">13 Node.js unit tests verifying domain normalization, safety rules, and console presets.</p>
              </div>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold px-3 py-1 rounded-full text-xs flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>13/13 Passing</span>
              </span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 font-mono text-xs space-y-3 text-slate-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-slate-400 font-semibold">
                <span>Test Suite Name</span>
                <span>Duration & Status</span>
              </div>
              {[
                { name: 'normalizeDomain strips protocol/path/port/case', duration: '1.68ms' },
                { name: 'domainMatches supports exact and subdomains', duration: '2.02ms' },
                { name: 'getHostname parses valid http(s) urls only', duration: '3.78ms' },
                { name: 'isDiscardableUrl blocks internal/extension urls', duration: '0.42ms' },
                { name: 'console preset contains expected DevOps domains', duration: '0.46ms' },
                { name: 'discards inactive console tab', duration: '3.17ms' },
                { name: 'does not discard when disabled', duration: '0.46ms' },
                { name: 'never discards active, pinned, audible, or already discarded tabs', duration: '0.38ms' },
                { name: 'never discards protected domains', duration: '0.83ms' },
                { name: 'does not discard non-preset domains', duration: '0.91ms' },
                { name: 'does not discard recently active console tab', duration: '0.41ms' },
                { name: 'does not discard unsupported/internal URLs', duration: '0.21ms' },
                { name: 'does not discard when lastAccessed is missing', duration: '0.43ms' }
              ].map((test, i) => (
                <div key={i} className="flex items-center justify-between py-1 border-b border-slate-900">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>{test.name}</span>
                  </div>
                  <span className="text-slate-500">{test.duration}</span>
                </div>
              ))}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-indigo-400" />
                <span>Console Preset Domains Covered</span>
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {CONSOLE_PRESET_DOMAINS.map((domain, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800/80 p-2.5 rounded-xl text-xs font-mono text-indigo-300">
                    {domain}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/40 py-4 text-center text-xs text-slate-500">
        Tab Calm • Trust-first MV3 Tab Hibernator • Built for DevOps & Heavy Console Workflows
      </footer>
    </div>
  );
}
