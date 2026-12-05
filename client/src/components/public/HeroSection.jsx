import React from 'react';
import { ArrowRight, Terminal, ShieldCheck, Zap, Cpu } from 'lucide-react';
import GlitchText from './GlitchText.jsx';

// Precision Enterprise Partner Logos (Clean Monochrome Vector SVGs)
function AwsLogo() {
  return (
    <svg className="partner-logo-svg" viewBox="0 0 100 32" fill="currentColor">
      <path d="M22.4 16.5c0-1.8-.4-3.2-1.3-4.3-.9-1-2.2-1.6-3.8-1.6-1.5 0-2.8.5-3.8 1.5-.9 1-1.4 2.5-1.4 4.3 0 1.8.5 3.3 1.4 4.3.9 1 2.2 1.5 3.8 1.5 1.6 0 2.9-.5 3.8-1.5.9-1.1 1.3-2.5 1.3-4.2zm-4.3 8.3c-2.4 0-4.4-.7-5.9-2.1-1.5-1.4-2.2-3.4-2.2-6.1 0-2.7.7-4.8 2.2-6.2 1.5-1.4 3.5-2.1 6-2.1 2.4 0 4.4.7 5.8 2.1 1.5 1.4 2.2 3.5 2.2 6.2 0 2.7-.7 4.7-2.2 6.1-1.5 1.4-3.5 2.1-5.9 2.1zm22.4-1.2h-3.4l-3.2-10.6-3.2 10.6h-3.3l-5-15.6h3.6l3.1 11.2 3.3-11.2h3.1l3.3 11.2 3.1-11.2h3.4l-5.2 15.6zm14.1.8c-2.1 0-4-.5-5.5-1.5l1.4-2.5c1.2.8 2.7 1.2 4.2 1.2 1.3 0 2.3-.3 3-.9.7-.6 1-1.3 1-2.2 0-.8-.3-1.4-.9-1.9-.6-.5-1.6-.9-3-1.3-1.8-.5-3.2-1.2-4.1-2.1-.9-.9-1.4-2-1.4-3.4 0-1.6.6-3 1.9-4 1.3-1 2.9-1.6 5-1.6 1.8 0 3.5.4 4.8 1.2l-1.2 2.5c-1.1-.7-2.4-1-3.7-1-1.2 0-2.1.3-2.8.8-.7.5-1 1.2-1 2 0 .7.3 1.3.8 1.7.5.4 1.5.8 2.9 1.2 1.9.5 3.3 1.2 4.2 2.1.9.9 1.4 2.1 1.4 3.5 0 1.8-.7 3.2-2.1 4.3-1.4 1.1-3.2 1.7-5.5 1.7zm-41-2.8c-1.4.9-3.2 1.4-5.3 1.4-2.5 0-4.3-.7-5.5-2.1-1.2-1.4-1.7-3.3-1.7-5.8v-9.1h3.3v8.8c0 1.9.3 3.3 1 4.2.7.9 1.8 1.3 3.4 1.3 1.6 0 3-.5 4.1-1.5v-12.8h3.3v17h-3.1v-1.4z" />
      <path d="M12 28.5c22.5 8.2 49.8 6.5 70.2-4.1.9-.5.4-1.3-.6-.9-19.8 10.3-46.8 12-68.8 4.2-.9-.3-1.6.4-.8.8z" />
      <path d="M84.2 21.8c-1-.9-5.8-.4-8.5-.2-.8.1-1 .8-.2 1.2 2.8 1.8 7.8 2.7 9.2 1.2 1.1-1.3.4-6.1-.5-2.2z" />
    </svg>
  );
}

function GoogleLogo() {
  return (
    <svg className="partner-logo-svg" viewBox="0 0 110 30" fill="currentColor">
      <path d="M14.2 16.5v-4h10c.1.7.2 1.4.2 2.2 0 2.8-.7 6.2-2.9 8.4-2.1 2.2-5 3.4-8.8 3.4-6.9 0-12.5-5.6-12.5-12.5S5.8 1.5 12.7 1.5c3.7 0 6.4 1.5 8.4 3.4l-2.6 2.6c-1.4-1.3-3.3-2.3-5.8-2.3-4.7 0-8.5 3.8-8.5 8.5s3.8 8.5 8.5 8.5c3.1 0 4.8-1.3 5.9-2.3.9-.9 1.5-2.1 1.7-3.9h-6.1v-.5z" />
      <path d="M34.8 18.2c0 4.9-3.7 8.5-8.5 8.5s-8.5-3.6-8.5-8.5 3.7-8.5 8.5-8.5 8.5 3.6 8.5 8.5zm-3.7 0c0-3.3-2.3-5.5-4.8-5.5s-4.8 2.2-4.8 5.5 2.3 5.5 4.8 5.5 4.8-2.2 4.8-5.5z" />
      <path d="M53.5 18.2c0 4.9-3.7 8.5-8.5 8.5s-8.5-3.6-8.5-8.5 3.7-8.5 8.5-8.5 8.5 3.6 8.5 8.5zm-3.7 0c0-3.3-2.3-5.5-4.8-5.5s-4.8 2.2-4.8 5.5 2.3 5.5 4.8 5.5 4.8-2.2 4.8-5.5z" />
      <path d="M71.5 10.2v15.7c0 6.5-3.8 9.1-8.3 9.1-4.2 0-6.8-2.9-7.8-5.1l3.3-1.4c.7 1.4 2.1 3.1 4.5 3.1 3 0 4.8-1.8 4.8-5.2v-1.3h-.1c-.9 1.1-2.6 2-4.7 2-4.5 0-8.5-3.8-8.5-8.6 0-4.7 4-8.6 8.5-8.6 2.1 0 3.8.9 4.7 1.9h.1v-1.6h3.6zm-3.4 8.1c0-3.2-2.1-5.5-4.7-5.5s-4.8 2.2-4.8 5.5 2.2 5.4 4.8 5.4 4.7-2.2 4.7-5.4z" />
      <path d="M77.4 2.5v23.8h-3.7V2.5h3.7z" />
      <path d="M91 21.4l2.9 2c-1 1.4-3.3 3.9-7.3 3.9-6.2 0-8.3-4.8-8.3-8.5 0-5.2 3.7-8.6 8-8.6 4.6 0 6.7 3.6 7.4 5.5l.4 1-11.8 4.9c.9 1.8 2.3 2.8 4.4 2.8 2 0 3.4-1 4.3-3.1zm-8.7-3.5l7.9-3.3c-.4-.7-1.5-1.9-3.3-1.9-2.1 0-4 1.8-4.6 5.2z" />
    </svg>
  );
}

function MicrosoftLogo() {
  return (
    <svg className="partner-logo-svg" viewBox="0 0 115 26" fill="currentColor">
      <rect x="0" y="2" width="9.5" height="9.5" fill="#22c55e" opacity="0.9" />
      <rect x="11.5" y="2" width="9.5" height="9.5" fill="#34d399" opacity="0.9" />
      <rect x="0" y="13.5" width="9.5" height="9.5" fill="#10b981" opacity="0.9" />
      <rect x="11.5" y="13.5" width="9.5" height="9.5" fill="#059669" opacity="0.9" />
      <g transform="translate(28, 18)" style={{ font: '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', letterSpacing: '-0.3px' }}>
        <text fill="currentColor">Microsoft</text>
      </g>
    </svg>
  );
}

function TMobileLogo() {
  return (
    <svg className="partner-logo-svg" viewBox="0 0 95 24" fill="currentColor">
      <path d="M2 5h14v4H10v12H6V9H2V5z" fill="currentColor" />
      <circle cx="21" cy="7" r="1.8" fill="#22c55e" />
      <circle cx="26" cy="7" r="1.8" fill="#22c55e" />
      <circle cx="31" cy="7" r="1.8" fill="#22c55e" />
      <g transform="translate(38, 17)" style={{ font: '700 13px "Space Grotesk", sans-serif', letterSpacing: '0.8px' }}>
        <text fill="currentColor">Mobile</text>
      </g>
    </svg>
  );
}

function OracleLogo() {
  return (
    <svg className="partner-logo-svg" viewBox="0 0 100 24" fill="currentColor">
      <path d="M12 4c-5.5 0-10 4.5-10 10s4.5 10 10 10 10-4.5 10-10-4.5-10-10-10zm0 16.5c-3.6 0-6.5-2.9-6.5-6.5s2.9-6.5 6.5-6.5 6.5 2.9 6.5 6.5-2.9 6.5-6.5 6.5z" />
      <g transform="translate(26, 17)" style={{ font: '700 13px "Space Grotesk", sans-serif', letterSpacing: '2px' }}>
        <text fill="currentColor">ORACLE</text>
      </g>
    </svg>
  );
}

export default function HeroSection() {
  return (
    <section className="pro-hero-section cyber-hero-platform" id="home">
      {/* Ambient Cyber Grid & Spotlight Aura */}
      <div className="cyber-grid-overlay" aria-hidden="true" />
      <div className="cyber-ambient-aura" aria-hidden="true" />

      <div className="pro-hero-wrapper">
        <div className="pro-hero-centered">
          {/* High-Impact Tactical Badge */}
          <div className="pro-badge cyber-theme-badge">
            <span className="pro-badge-dot pulse-beacon" />
            <span className="badge-category">OFFENSIVE SECURITY</span>
            <span className="badge-sep">/</span>
            <span className="badge-detail">ADVERSARY EMULATION & ZERO-TRUST</span>
          </div>

          {/* Master Headline with Decryption Glitch Effect */}
          <h1 className="pro-hero-title">
            <span className="hero-title-main">Think like an attacker.</span>
            <br />
            <span className="pro-hero-accent">
              <GlitchText text="Defend with precision." intervalMs={10000} />
            </span>
          </h1>

          {/* Description */}
          <p className="pro-hero-desc">
            Adversary emulation, ring-0 kernel vulnerability research, and zero-trust
            architecture validation engineered to protect mission-critical enterprise environments.
          </p>

          {/* Tactical Action Buttons */}
          <div className="pro-hero-actions">
            <a href="#contact" className="pro-btn-primary cyber-cta-btn">
              <span>Discuss a Security Project</span>
              <ArrowRight size={16} className="btn-arrow-icon" />
            </a>
            <a href="#services" className="pro-btn-secondary cyber-sec-btn">
              <Terminal size={15} className="btn-terminal-icon" />
              <span>Explore Capabilities</span>
            </a>
          </div>

          {/* Live Adversary Emulation / Defense Stream Console Ribbon */}
          <div className="hero-telemetry-ribbon" title="Real-time containment telemetry stream">
            <div className="ribbon-beacon">
              <span className="beacon-dot" />
              <span className="beacon-text">LIVE SENSOR MESH</span>
            </div>
            <div className="ribbon-ticker">
              <span className="ticker-prompt">&gt;</span>
              <span className="ticker-cmd">atomic-test --vector=T1190 --containment=ring0</span>
              <span className="ticker-arrow">→</span>
              <span className="ticker-status">[OK] Syscall hook intercepted in 3.4ms // Zero breach vectors</span>
            </div>
          </div>

          {/* Key Enterprise Metrics (Clean, High-Density Executive Layout) */}
          <div className="pro-hero-metrics cyber-metrics-panel">
            <div className="pro-metric-card">
              <div className="metric-header-tag">
                <ShieldCheck size={14} className="metric-tag-icon green" />
                <span>0-DAY PREVENTION</span>
              </div>
              <span className="pro-metric-val">100%</span>
              <span className="pro-metric-lbl">Breach Vector Mitigation</span>
              <span className="pro-metric-sub">Zero unmitigated breach vectors</span>
            </div>

            <div className="pro-metric-divider" />

            <div className="pro-metric-card">
              <div className="metric-header-tag">
                <Zap size={14} className="metric-tag-icon cyan" />
                <span>RESPONSE SLA</span>
              </div>
              <span className="pro-metric-val cyber-val-cyan">&lt; 4 min</span>
              <span className="pro-metric-lbl">Mean Response Time</span>
              <span className="pro-metric-sub">Real-time telemetry containment</span>
            </div>

            <div className="pro-metric-divider" />

            <div className="pro-metric-card">
              <div className="metric-header-tag">
                <Cpu size={14} className="metric-tag-icon emerald" />
                <span>PERIMETER SCALE</span>
              </div>
              <span className="pro-metric-val">14,000+</span>
              <span className="pro-metric-lbl">Endpoints Fortified</span>
              <span className="pro-metric-sub">Across hybrid & cloud perimeters</span>
            </div>
          </div>

          {/* Enterprise Client Trust Bar */}
          <div className="pro-hero-trust">
            <span className="pro-trust-label">TRUSTED BY LEADING ENTERPRISE SECURITY & DEFENSE TEAMS</span>
            <div className="pro-trust-logos">
              <div className="pro-logo-item" title="Amazon Web Services">
                <AwsLogo />
              </div>
              <div className="pro-logo-item" title="Google Cloud">
                <GoogleLogo />
              </div>
              <div className="pro-logo-item" title="Microsoft Security">
                <MicrosoftLogo />
              </div>
              <div className="pro-logo-item" title="T-Mobile">
                <TMobileLogo />
              </div>
              <div className="pro-logo-item" title="Oracle Enterprise">
                <OracleLogo />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
