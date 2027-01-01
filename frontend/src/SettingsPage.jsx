
import React, { useMemo, useState } from "react";
import "./SettingsPage.css";

const NAV_ITEMS = [
  { id: "whatsapp", label: "WhatsApp Integration", icon: "message" },
  { id: "calls", label: "Call Settings", icon: "phone" },
  { id: "meta", label: "Meta Embedded Signup", icon: "facebook" },
  { id: "email", label: "Email Settings", icon: "mail" },
  { id: "security", label: "Security", icon: "shield" },
  { id: "developer", label: "Developer API", icon: "code" },
  { id: "waapi", label: "WhatsApp API", icon: "network" },
  { id: "webhook", label: "Webhook", icon: "webhook" },
  { id: "faqs", label: "FAQs", icon: "help" },
];

const FAQS = [
  {
    q: "How does Meta Embedded Signup connect my WhatsApp Business number?",
    a: 'Click "Open Meta Embedded Signup" to securely authorize your Meta Business Account and select your WhatsApp Business number directly in a guided popup—no manual permanent tokens, WABA IDs, or developer copying required.',
  },
  {
    q: "Are AI Calling campaigns compliant with TRAI DND regulations?",
    a: "Yes. When the TRAI DND Check toggle is enabled under Call Settings, Samvix AI automatically scrubs numbers against the NDNC registry and enforces outbound calling windows (09:00 AM – 08:00 PM IST).",
  },
  {
    q: "What are the WhatsApp Business API messaging limits?",
    a: "Newly connected numbers typically start at 1,000 business-initiated conversations per 24 hours (Tier 1) and scale automatically to 10K, 100K, and Unlimited based on message quality and phone verification status.",
  },
  {
    q: "How do I verify incoming Samvix AI Webhook payloads?",
    a: "Every webhook POST includes an X-Samvix-Signature HMAC-SHA256 header signed using your Webhook Secret Key shown in the Webhook tab. Compare it server-side before processing events.",
  },
  {
    q: "Is my workspace data and API key storage secure?",
    a: "API keys are masked by default, stored encrypted at rest, and scoped to your workspace. We strongly recommend enforcing 2FA for all Owner/Admin accounts and maintaining an IP allowlist.",
  },
];

function Icon({ name, size = 17 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
    phone: <><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.4 2.8a2 2 0 0 1-.6 1.7L7.6 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.4a2 2 0 0 1 1.6 1.9Z" /></>,
    facebook: <><path d="M15 21v-8h3l.5-4H15V7c0-1.2.4-2 2-2h1.7V1.4C18 1.2 16.8 1 15.5 1 12.5 1 10.5 2.8 10.5 6v3H7v4h3.5v8" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    code: <><path d="m8 17-5-5 5-5M16 7l5 5-5 5M14 4l-4 16" /></>,
    network: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><path d="M10 6.5h4a2 2 0 0 1 2 2v5.5M6.5 10v4a2 2 0 0 0 2 2H14" /></>,
    webhook: <><path d="M18 8a3 3 0 1 0-3-3" /><path d="M6 16a3 3 0 1 0 3 3" /><path d="M18 16a3 3 0 1 0 3 3" /><path d="m8 8 4 7m4-7-4 7m-2 2h4" /></>,
    help: <><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m.1 4h.01" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m18 6-12 12M6 6l12 12" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  };

  return <svg {...common}>{paths[name] || paths.help}</svg>;
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`sp-toggle ${checked ? "is-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="sp-field">
      <span className="sp-field-label">{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Status({ connected }) {
  return (
    <span className={`sp-status ${connected ? "connected" : "pending"}`}>
      <i /> {connected ? "Connected" : "Not Connected"}
    </span>
  );
}

export default function SettingsPage({ searchQuery = "" }) {
  const [activeTab, setActiveTab] = useState("whatsapp");
  const [metaOpen, setMetaOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [business, setBusiness] = useState("Samvix Realty Group (Verified)");
  const [phone, setPhone] = useState("+91 98260 55410");
  const [toast, setToast] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [callRecording, setCallRecording] = useState(true);
  const [dnd, setDnd] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);
  const [passwordPolicy, setPasswordPolicy] = useState("Strong");
  const [ipAllowlist, setIpAllowlist] = useState(false);
  const [sessions, setSessions] = useState([
    { device: "Windows · Chrome", location: "Indore, India", current: true },
    { device: "Android · Chrome", location: "Indore, India", current: false },
    { device: "MacOS · Safari", location: "Mumbai, India", current: false },
  ]);
  const [apiKey, setApiKey] = useState("sk_live_samvix_••••••••••••••••");
  const [showKey, setShowKey] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("https://your-domain.com/api/samvix-webhook");
  const [webhookSecret] = useState("whsec_samvix_••••••••••••••");
  const [showSecret, setShowSecret] = useState(false);
  const [webhookLog, setWebhookLog] = useState([]);
  const [events, setEvents] = useState(["lead.created", "lead.updated", "call.completed", "whatsapp.message"]);
  const [email, setEmail] = useState("sales@samvixrealty.in");
  const [sender, setSender] = useState("Samvix Realty Desk");
  const [smtpHost, setSmtpHost] = useState("smtp.gmail.com");
  const [smtpPort, setSmtpPort] = useState("587");
  const [faqSearch, setFaqSearch] = useState("");

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const filteredNav = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NAV_ITEMS.filter((item) => !q || item.label.toLowerCase().includes(q));
  }, [searchQuery]);

  const filteredFaqs = useMemo(() => {
    const q = `${searchQuery} ${faqSearch}`.trim().toLowerCase();
    return FAQS.filter((item) => !q || `${item.q} ${item.a}`.toLowerCase().includes(q));
  }, [searchQuery, faqSearch]);

  const selectTab = (id) => setActiveTab(id);

  const save = (message = "Settings saved successfully") => notify(message);

  const connectMeta = () => {
    setConnected(true);
    setMetaOpen(false);
    notify("WhatsApp Business account connected successfully");
  };

  const generateKey = () => {
    setApiKey(`sk_live_samvix_${Math.random().toString(36).slice(2, 18)}`);
    setShowKey(true);
    notify("New API key generated");
  };

  const copyText = async (value, message = "Copied to clipboard") => {
    try {
      await navigator.clipboard.writeText(value);
      notify(message);
    } catch {
      notify("Clipboard access is not available in this browser");
    }
  };

  const testWebhook = () => {
    const time = new Date().toLocaleTimeString();
    setWebhookLog((old) => [{ time, status: "200 OK", event: "webhook.test", message: "Test payload delivered successfully" }, ...old]);
    notify("Webhook test completed · 200 OK");
  };

  const revokeSession = (index) => {
    setSessions((old) => old.filter((_, i) => i !== index));
    notify("Session revoked");
  };

  const toggleEvent = (event) => {
    setEvents((old) => old.includes(event) ? old.filter((x) => x !== event) : [...old, event]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "whatsapp":
        return (
          <>
            <div className="sp-panel-heading">
              <div><h2>WhatsApp Integration</h2><p>Connect and manage your WhatsApp Business communication.</p></div>
              <Status connected={connected} />
            </div>
            <div className="sp-connection-card">
              <div className="sp-brand-icon whatsapp-brand"><Icon name="message" size={25} /></div>
              <div className="sp-grow"><h3>WhatsApp Business Platform</h3><p>Official Meta WhatsApp Business API connection</p><span className="sp-mini-tag">Meta Cloud API</span></div>
              <Status connected={connected} />
            </div>
            <div className="sp-info-grid">
              <div className="sp-info-box"><span>Business Account</span><strong>{connected ? business : "Not connected"}</strong></div>
              <div className="sp-info-box"><span>Phone Number</span><strong>{connected ? phone : "—"}</strong></div>
              <div className="sp-info-box"><span>Connection Method</span><strong>Meta Embedded Signup</strong></div>
              <div className="sp-info-box"><span>Message Sender</span><strong>{connected ? "Active" : "Inactive"}</strong></div>
            </div>
            <div className="sp-callout"><Icon name="help" /><div><strong>Connect your WhatsApp Business account</strong><p>Use Meta's secure signup flow to authorize your business and choose the phone number you want to connect.</p></div></div>
            <div className="sp-actions"><button className="sp-btn primary" onClick={() => setMetaOpen(true)}> <Icon name="message" /> {connected ? "Manage WhatsApp Connection" : "Connect WhatsApp Business"}</button><button className="sp-btn secondary" onClick={() => selectTab("meta")}>View setup guide</button></div>
          </>
        );

      case "calls":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>Call Settings</h2><p>Configure outbound calling provider, operating hours and compliance.</p></div><span className="sp-mini-tag">Voice configuration</span></div>
            <div className="sp-form-grid">
              <Field label="Calling Provider"><select defaultValue="Exotel Cloud SIP"><option>Exotel Cloud SIP</option><option>Twilio Voice</option><option>Custom SIP Provider</option></select></Field>
              <Field label="DID / Business Number"><input defaultValue="+91 731 482 1900" /></Field>
              <Field label="Calling Start Time"><input type="time" defaultValue="09:00" /></Field>
              <Field label="Calling End Time"><input type="time" defaultValue="20:00" /></Field>
            </div>
            <div className="sp-setting-row"><div><strong>Call Recording</strong><p>Record calls for quality review and training.</p></div><Toggle checked={callRecording} onChange={setCallRecording} label="Call recording" /></div>
            <div className="sp-setting-row"><div><strong>TRAI DND Check</strong><p>Scrub numbers against NDNC registry before outbound campaigns.</p></div><Toggle checked={dnd} onChange={setDnd} label="TRAI DND check" /></div>
            <div className="sp-callout"><Icon name="shield" /><div><strong>Calling compliance window</strong><p>Outbound calls are restricted to 09:00 AM – 08:00 PM IST when compliance checks are enabled.</p></div></div>
            <div className="sp-actions"><button className="sp-btn primary" onClick={() => save("Call settings saved")}>Save Call Settings</button></div>
          </>
        );

      case "meta":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>Meta Embedded Signup</h2><p>Securely connect your Meta Business Account without manually copying tokens.</p></div><Status connected={connected} /></div>
            <div className="sp-meta-banner"><div className="sp-meta-logo">f</div><div><h3>Connect with Meta</h3><p>Authorize your business account and select a WhatsApp Business phone number through Meta's guided signup.</p></div></div>
            <div className="sp-steps">
              {["Choose Meta Business Account", "Select WhatsApp Business number", "Authorize and connect"].map((step, i) => <div className="sp-step" key={step}><span className={connected ? "done" : ""}>{connected ? "✓" : i + 1}</span><p>{step}</p></div>)}
            </div>
            <div className="sp-info-grid"><div className="sp-info-box"><span>Connection Status</span><Status connected={connected} /></div><div className="sp-info-box"><span>Business</span><strong>{connected ? business : "Not selected"}</strong></div><div className="sp-info-box"><span>WhatsApp Number</span><strong>{connected ? phone : "Not selected"}</strong></div><div className="sp-info-box"><span>Authorization</span><strong>{connected ? "Authorized" : "Pending"}</strong></div></div>
            <div className="sp-actions"><button className="sp-btn primary" onClick={() => setMetaOpen(true)}>Open Meta Embedded Signup</button>{connected && <button className="sp-btn secondary" onClick={() => { setConnected(false); notify("Demo connection reset"); }}>Reset demo connection</button>}</div>
            <p className="sp-muted-note">Prototype demonstration only. A production connection requires Meta app credentials and backend authorization.</p>
          </>
        );

      case "email":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>Email Settings</h2><p>Configure SMTP details for workspace notifications and communication.</p></div><span className="sp-mini-tag">SMTP</span></div>
            <div className="sp-form-grid">
              <Field label="Email Provider"><select defaultValue="Google Workspace SMTP"><option>Google Workspace SMTP</option><option>Microsoft 365</option><option>Custom SMTP</option></select></Field>
              <Field label="Encryption"><select defaultValue="TLS"><option>TLS</option><option>SSL</option><option>None</option></select></Field>
              <Field label="SMTP Host"><input value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} /></Field>
              <Field label="SMTP Port"><input value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} /></Field>
              <Field label="Sender Name"><input value={sender} onChange={(e) => setSender(e.target.value)} /></Field>
              <Field label="Sender Email"><input value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            </div>
            <div className="sp-actions"><button className="sp-btn secondary" onClick={() => notify(`Demo test email prepared for ${email}`)}>Send Test Email</button><button className="sp-btn primary" onClick={() => save("Email settings saved")}>Save Email Settings</button></div>
            <p className="sp-muted-note">Email sending is a frontend demo and is not connected to a live SMTP server.</p>
          </>
        );

      case "security":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>Security</h2><p>Manage account protection, password requirements and active sessions.</p></div><span className="sp-mini-tag">Owner security</span></div>
            <div className="sp-setting-row"><div><strong>Enforce Two-Factor Authentication</strong><p>Require 2FA for Owner and Admin accounts.</p></div><Toggle checked={twoFactor} onChange={setTwoFactor} label="Two factor authentication" /></div>
            <Field label="Password Policy"><select value={passwordPolicy} onChange={(e) => setPasswordPolicy(e.target.value)}><option>Standard</option><option>Strong</option><option>Very Strong</option></select></Field>
            <div className="sp-setting-row"><div><strong>IP Allowlist</strong><p>Restrict workspace access to approved IP addresses.</p></div><Toggle checked={ipAllowlist} onChange={setIpAllowlist} label="IP allowlist" /></div>
            <div className="sp-subheading"><h3>Active Sessions</h3><span>{sessions.length} sessions</span></div>
            <div className="sp-session-list">{sessions.map((session, i) => <div className="sp-session" key={`${session.device}-${i}`}><div className="sp-session-icon"><Icon name="shield" /></div><div className="sp-grow"><strong>{session.device} {session.current && <span className="sp-current-tag">Current</span>}</strong><p>{session.location}</p></div>{!session.current && <button className="sp-text-btn danger" onClick={() => revokeSession(i)}>Revoke</button>}</div>)}</div>
            <div className="sp-actions"><button className="sp-btn primary" onClick={() => save("Security preferences saved")}>Save Security Settings</button></div>
          </>
        );

      case "developer":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>Developer API</h2><p>Manage API credentials and connect your applications with Samvix.</p></div><span className="sp-mini-tag">REST API</span></div>
            <div className="sp-api-card"><div><span className="sp-overline">SECRET API KEY</span><strong className="sp-key-value">{showKey ? apiKey : "sk_live_samvix_••••••••••••••••"}</strong></div><div className="sp-inline-actions"><button className="sp-icon-btn" title="Reveal key" onClick={() => setShowKey(!showKey)}><Icon name="eye" /></button><button className="sp-icon-btn" title="Copy key" onClick={() => copyText(apiKey)}><Icon name="copy" /></button></div></div>
            <div className="sp-actions"><button className="sp-btn primary" onClick={generateKey}><Icon name="plus" /> Generate New API Key</button></div>
            <div className="sp-callout"><Icon name="shield" /><div><strong>Keep your API key secure</strong><p>Do not share secret keys in public repositories or client-side applications. Rotate keys if you suspect they have been exposed.</p></div></div>
            <div className="sp-docs-box"><div><h3>REST API Documentation</h3><p>Use the API to integrate leads, contacts, calls and workspace data.</p></div><code>https://api.samvixai.com/v1</code><button className="sp-btn secondary" onClick={() => notify("API documentation link is a prototype placeholder")}>View API Docs <span>↗</span></button></div>
          </>
        );

      case "waapi":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>WhatsApp API</h2><p>View WhatsApp Business API identifiers, messaging limits and templates.</p></div><Status connected={connected} /></div>
            <div className="sp-info-grid"><div className="sp-info-box"><span>WhatsApp Business Account ID</span><strong>{connected ? "102938475610293" : "Pending connection"}</strong></div><div className="sp-info-box"><span>Phone Number ID</span><strong>{connected ? "109283746501928" : "Pending connection"}</strong></div><div className="sp-info-box"><span>Business Phone</span><strong>{connected ? phone : "—"}</strong></div><div className="sp-info-box"><span>Messaging Tier</span><strong>Tier 1 · 1,000 / 24h</strong></div></div>
            <div className="sp-subheading"><h3>Messaging Usage</h3><strong>342 / 1,000</strong></div>
            <div className="sp-progress"><span style={{ width: "34.2%" }} /></div><p className="sp-muted-note">342 business-initiated conversations used in the current 24-hour window.</p>
            <div className="sp-subheading"><h3>Message Templates</h3><span className="sp-mini-tag">Demo data</span></div>
            <div className="sp-template-list"><div><strong>Welcome Message</strong><span className="sp-status connected">Approved</span></div><div><strong>Site Visit Reminder</strong><span className="sp-status connected">Approved</span></div><div><strong>Follow-up Message</strong><span className="sp-status pending">Pending</span></div></div>
          </>
        );

      case "webhook":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>Webhook</h2><p>Send real-time workspace event notifications to your endpoint.</p></div><span className="sp-mini-tag">Event delivery</span></div>
            <Field label="Webhook Endpoint URL"><input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} /></Field>
            <Field label="Webhook Secret Key"><div className="sp-secret-input"><input readOnly value={showSecret ? webhookSecret : "whsec_samvix_••••••••••••••"} /><button className="sp-icon-btn" onClick={() => setShowSecret(!showSecret)}><Icon name="eye" /></button><button className="sp-icon-btn" onClick={() => copyText(webhookSecret)}><Icon name="copy" /></button></div></Field>
            <div className="sp-subheading"><h3>Subscribe to Events</h3><span>{events.length} selected</span></div>
            <div className="sp-event-grid">{["lead.created", "lead.updated", "call.completed", "whatsapp.message"].map((event) => <label className="sp-check-row" key={event}><input type="checkbox" checked={events.includes(event)} onChange={() => toggleEvent(event)} /><code>{event}</code></label>)}</div>
            <div className="sp-actions"><button className="sp-btn secondary" onClick={() => copyText(webhookUrl)}>Copy Endpoint</button><button className="sp-btn primary" onClick={testWebhook}>Send Test Payload</button></div>
            <div className="sp-subheading"><h3>Delivery Logs</h3><span>{webhookLog.length} events</span></div>
            {webhookLog.length ? webhookLog.map((log, i) => <div className="sp-log-row" key={i}><span className="sp-status connected">{log.status}</span><strong>{log.event}</strong><span>{log.time}</span><small>{log.message}</small></div>) : <div className="sp-empty">No webhook delivery logs yet. Send a test payload to see activity here.</div>}
          </>
        );

      case "faqs":
        return (
          <>
            <div className="sp-panel-heading"><div><h2>Frequently Asked Questions</h2><p>Quick answers about your Samvix workspace configuration.</p></div></div>
            <div className="sp-faq-search"><Icon name="search" /><input value={faqSearch} onChange={(e) => setFaqSearch(e.target.value)} placeholder="Search frequently asked questions..." /></div>
            <div className="sp-faq-list">{filteredFaqs.map((faq, i) => <div className={`sp-faq ${openFaq === i ? "open" : ""}`} key={faq.q}><button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}><span>{faq.q}</span><b>{openFaq === i ? "−" : "+"}</b></button>{openFaq === i && <p>{faq.a}</p>}</div>)}{filteredFaqs.length === 0 && <div className="sp-empty">No matching FAQs found.</div>}</div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="sp-page">
      <div className="sp-page-intro">
        <h1>Settings</h1>
        <p>Your WhatsApp, calling and email connections — all in one place.</p>
      </div>

      <div className="sp-layout">
        <aside className="sp-subnav">
          <div className="sp-subnav-label">SETTINGS MENU</div>
          {filteredNav.map((item) => (
            <button
              key={item.id}
              className={`sp-nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => selectTab(item.id)}
            >
              <Icon name={item.icon} size={17} />
              <span>{item.label}</span>
            </button>
          ))}
          {filteredNav.length === 0 && <p className="sp-no-results">No settings found.</p>}
        </aside>

        <main className="sp-main-card">
          {renderContent()}
        </main>
      </div>

      <footer className="sp-footer">
        Samvix AI UI Prototype · Page 11: Settings (Owner / Admin View) · Illustrative configuration data
      </footer>

      {metaOpen && (
        <div className="sp-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setMetaOpen(false); }}>
          <div className="sp-modal">
            <div className="sp-modal-header">
              <div><span className="sp-meta-logo small">f</span><div><h2>Meta Embedded Signup</h2><p>Connect your WhatsApp Business account</p></div></div>
              <button className="sp-modal-close" onClick={() => setMetaOpen(false)}><Icon name="close" /></button>
            </div>
            <div className="sp-modal-body">
              <div className="sp-modal-progress"><span /><span /><span /></div>
              <div className="sp-modal-demo-label">DEMO SIGNUP FLOW</div>
              <h3>Select your business account</h3>
              <p className="sp-modal-description">Choose the Meta Business Account you want to connect to Samvix AI.</p>
              <Field label="Meta Business Account"><select value={business} onChange={(e) => setBusiness(e.target.value)}><option>Samvix Realty Group (Verified)</option><option>Samvix Properties (Verified)</option></select></Field>
              <Field label="WhatsApp Business Phone Number"><input value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
              <div className="sp-modal-note"><Icon name="shield" /><span>Your authorization is represented as a local UI prototype. No real Meta account is contacted.</span></div>
              <button className="sp-btn primary sp-authorize" onClick={connectMeta}>Authorize & Connect <span>→</span></button>
              <button className="sp-cancel-btn" onClick={() => setMetaOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="sp-toast"><Icon name="check" /> {toast}</div>}
    </div>
  );
}
