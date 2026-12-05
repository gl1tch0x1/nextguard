import React, { useState, useEffect } from 'react';
import { ArrowRight, Activity, Terminal as TerminalIcon, Shield, Radio, Cpu, Layers } from 'lucide-react';

const TAB_DATA = {
  telemetry: {
    logs: [
      { time: '14:36:11', type: 'INFO', text: 'Starting reconnaissance on api.nexguard.io ...' },
      { time: '14:36:14', type: 'INFO', text: 'Discovered 142 endpoints (3 sovereign subdomains)' },
      { time: '14:36:17', type: 'WARN', text: 'Identified candidate authentication bypass vector' },
      { time: '14:36:21', type: 'EXEC', text: 'Synthesizing harmless atomic emulation payload' },
      { time: '14:36:24', type: 'OK', text: 'Defense-in-depth WAF rule verified: Dropped packet' },
      { time: '14:36:29', type: 'INFO', text: 'Scanning for BOLA/IDOR object reference patterns ...' },
      { time: '14:36:29', type: 'OK', text: 'Zero unauthorized authorization leakage confirmed' },
      { time: '14:36:32', type: 'INFO', text: 'Telemetry synchronization complete. Sensor mesh nominal.' }
    ]
  },
  attackChain: {
    logs: [
      { time: '14:37:01', type: 'CRIT', text: 'MITRE ATT&CK T1190: Infiltration sequence active' },
      { time: '14:37:05', type: 'INFO', text: 'T1059.001: PowerShell execution constrained language mode' },
      { time: '14:37:09', type: 'OK', text: 'Kernel eBPF probe detected unauthorized syscall 0x3b' },
      { time: '14:37:12', type: 'WARN', text: 'Lateral traversal attempt isolated in ephemeral sandbox' },
      { time: '14:37:18', type: 'OK', text: 'Zero credential extraction permitted. Canary intact.' }
    ]
  },
  auditLogs: {
    logs: [
      { time: '14:35:00', type: 'INFO', text: 'IAM Session Token validated: tenant_prod_sovereign_01' },
      { time: '14:35:12', type: 'OK', text: 'mTLS handshake verified: SHA256:e3b0c44298fc1c14...' },
      { time: '14:35:45', type: 'INFO', text: 'Ephemeral vault key rotated: vault-sec-ring0-master' },
      { time: '14:36:01', type: 'OK', text: 'SOC2 Type II / ISO27001 continuous audit assertions pass' }
    ]
  },
  system: {
    logs: [
      { time: '14:30:00', type: 'INFO', text: 'Ring-0 kernel telemetry daemon v4.19 active' },
      { time: '14:32:10', type: 'INFO', text: 'Distributed consensus nodes: 48 online, 0 degraded' },
      { time: '14:34:40', type: 'OK', text: 'Memory pressure nominal (38%), zero page faults' },
      { time: '14:36:30', type: 'OK', text: 'Telemetry ingest pipeline round-trip latency: 4.2ms' }
    ]
  }
};

const RECENT_ACTIVITIES = [
  { text: 'BOLA test completed - stage 02', time: '14:32', dot: 'dot-green', tag: 'RESOLVED' },
  { text: 'New endpoint discovered - /internal/v2', time: '14:28', dot: 'dot-cyan', tag: 'MAPPED' },
  { text: 'Adversary probe blocked on port 8443', time: '14:21', dot: 'dot-red', tag: 'ISOLATED' },
  { text: 'Cryptographic key rotation cycle', time: '14:18', dot: 'dot-green', tag: 'VERIFIED' },
  { text: 'Full perimeter scan complete', time: '14:12', dot: 'dot-green', tag: 'STABLE' }
];

export default function HeroTelemetryConsole() {
  const [activeTab, setActiveTab] = useState('telemetry');
  const [cpuUsage, setCpuUsage] = useState(18);
  const [memUsage, setMemUsage] = useState(42);
  const [netUsage, setNetUsage] = useState('14.8');
  const [streamIndex, setStreamIndex] = useState(0);

  // Live fluctuations in stats for authentic telemetry feel
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(14, Math.min(26, prev + delta));
      });
      setNetUsage((14.8 + (Math.random() * 0.8 - 0.4)).toFixed(1));
      setStreamIndex((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const currentLogs = TAB_DATA[activeTab]?.logs || TAB_DATA.telemetry.logs;

  return (
    <div className="telemetry-dock-container">
      {/* Outer Tactical Cyber Box */}
      <div className="telemetry-dock">
        {/* Dock Header Tabs */}
        <div className="dock-tabs-bar">
          <button
            type="button"
            className={`dock-tab ${activeTab === 'telemetry' ? 'active' : ''}`}
            onClick={() => setActiveTab('telemetry')}
          >
            <span className="dock-tab-pulse" />
            <TerminalIcon size={12} />
            <span>LIVE TELEMETRY</span>
          </button>
          <button
            type="button"
            className={`dock-tab ${activeTab === 'attackChain' ? 'active' : ''}`}
            onClick={() => setActiveTab('attackChain')}
          >
            <Shield size={12} />
            <span>ATTACK CHAIN</span>
          </button>
          <button
            type="button"
            className={`dock-tab ${activeTab === 'auditLogs' ? 'active' : ''}`}
            onClick={() => setActiveTab('auditLogs')}
          >
            <Layers size={12} />
            <span>AUDIT LOGS</span>
          </button>
          <button
            type="button"
            className={`dock-tab ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            <Cpu size={12} />
            <span>SYSTEM HEALTH</span>
          </button>

          <div className="dock-tab-spacer" />
          <div className="dock-stream-status mono">
            <span className="stream-ping-dot" />
            <span>STREAM: 60 FPS // BUFFER: 100% NOMINAL</span>
          </div>
        </div>

        {/* 4 Console Columns */}
        <div className="dock-content-grid">
          {/* Column 1: Live Terminal Log Stream */}
          <div className="dock-col dock-col-terminal">
            <div className="terminal-feed mono">
              {currentLogs.map((log, idx) => (
                <div key={idx} className="terminal-line">
                  <span className="term-time">{log.time}</span>
                  <span className={`term-tag tag-${log.type.toLowerCase()}`}>
                    [{log.type}]
                  </span>
                  <span className="term-msg">{log.text}</span>
                </div>
              ))}
              <div className="terminal-prompt">
                <span className="prompt-label">nexguard@telemetry-matrix:~$</span>
                <span className="prompt-cursor" />
              </div>
            </div>
          </div>

          {/* Column 2: System Health & Oscilloscope Waveform */}
          <div className="dock-col dock-col-health">
            <div className="col-header-row">
              <span className="col-title mono">CORE SYSTEM TELEMETRY</span>
              <span className="status-badge-stable mono">
                <span className="status-dot-emerald" /> STABLE
              </span>
            </div>

            {/* Live Pulsing Oscilloscope Waveform */}
            <div className="sparkline-wrapper">
              <svg className="sparkline-svg" viewBox="0 0 160 36" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="waveGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,22 L18,22 L24,12 L32,30 L40,16 L48,22 L68,22 L76,8 L84,34 L92,14 L100,22 L116,22 L124,14 L132,28 L140,22 L160,22 L160,36 L0,36 Z"
                  fill="url(#waveGlow)"
                />
                <path
                  d="M0,22 L18,22 L24,12 L32,30 L40,16 L48,22 L68,22 L76,8 L84,34 L92,14 L100,22 L116,22 L124,14 L132,28 L140,22 L160,22"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Metrics List */}
            <div className="metrics-list mono">
              <div className="metric-row">
                <span className="metric-name">CPU</span>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${cpuUsage}%` }} />
                </div>
                <span className="metric-val">{cpuUsage}%</span>
              </div>
              <div className="metric-row">
                <span className="metric-name">MEM</span>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${memUsage}%` }} />
                </div>
                <span className="metric-val">{memUsage}%</span>
              </div>
              <div className="metric-row">
                <span className="metric-name">NET</span>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: '54%' }} />
                </div>
                <span className="metric-val">{netUsage} MB/s</span>
              </div>
              <div className="metric-row">
                <span className="metric-name">DISK</span>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: '24%' }} />
                </div>
                <span className="metric-val">4.1 MB/s</span>
              </div>
            </div>
          </div>

          {/* Column 3: Recent Threat Activity */}
          <div className="dock-col dock-col-activity">
            <div className="col-header-row">
              <span className="col-title mono">RECENT THREAT RADAR</span>
              <a href="#services" className="col-header-link mono">
                View all <ArrowRight size={11} />
              </a>
            </div>

            <div className="activity-list">
              {RECENT_ACTIVITIES.map((act, i) => (
                <div key={i} className="activity-item">
                  <div className="activity-left">
                    <span className={`act-dot ${act.dot}`} />
                    <span className="act-text">{act.text}</span>
                  </div>
                  <div className="activity-right">
                    <span className={`act-tag tag-${act.tag.toLowerCase()} mono`}>{act.tag}</span>
                    <span className="act-time mono">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 4: 3D Animated Faceted Defense Prism & Triad */}
          <div className="dock-col dock-col-facet">
            <div className="facet-visual-wrap">
              {/* High-Tech Animated Refractive 3D Cyber Crystal */}
              <svg className="facet-crystal-svg" viewBox="0 0 100 100" fill="none">
                <defs>
                  <linearGradient id="prismGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#10b981" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#059669" stopOpacity="0.5" />
                  </linearGradient>
                  <filter id="prismGlow">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Outer Facets */}
                <polygon points="50,6 88,32 72,92 28,92 12,32" fill="#030806" stroke="#22c55e" strokeWidth="1.6" filter="url(#prismGlow)" />
                {/* Inner Refraction Axes */}
                <line x1="50" y1="6" x2="50" y2="92" stroke="#34d399" strokeWidth="1.2" strokeDasharray="3 3" />
                <line x1="12" y1="32" x2="88" y2="32" stroke="#22c55e" strokeWidth="1.2" />
                <line x1="12" y1="32" x2="50" y2="58" stroke="#10b981" strokeWidth="1" />
                <line x1="88" y1="32" x2="50" y2="58" stroke="#10b981" strokeWidth="1" />
                <line x1="28" y1="92" x2="50" y2="58" stroke="#10b981" strokeWidth="1" />
                <line x1="72" y1="92" x2="50" y2="58" stroke="#10b981" strokeWidth="1" />
                {/* Core Glowing Diamond */}
                <polygon points="50,22 74,40 62,80 38,80 26,40" fill="url(#prismGrad)" stroke="#34d399" strokeWidth="1.2" />
                {/* Center Core Spark */}
                <circle cx="50" cy="50" r="3" fill="#ffffff" filter="url(#prismGlow)" />
              </svg>
            </div>
            <div className="facet-copy-wrap">
              <div className="triad-lines">
                <div className="triad-line">REAL ATTACKS.</div>
                <div className="triad-line">REAL INSIGHTS.</div>
                <div className="triad-line">REAL DEFENSE.</div>
              </div>
              <a href="#services" className="facet-method-link mono">
                <span>VIEW METHODOLOGY</span>
                <ArrowRight size={13} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Console Bottom Annotation Bar */}
      <div className="dock-bottom-meta">
        <div className="meta-left mono">
          <span className="meta-stripes">/////</span>
          <span className="meta-label">FIG 01. / OFFENSIVE SECURITY TELEMETRY CONSOLE</span>
        </div>
        <div className="meta-right mono">
          <span className="meta-dash">—</span>
          <span>POST-QUANTUM RESILIENT · ZERO-TRUST VALIDATED</span>
        </div>
      </div>
    </div>
  );
}
