export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const BASE_STYLES = `
  :root {
    --bg: #09090b;
    --surface: #121216;
    --surface-2: #18181f;
    --border: #272730;
    --text: #f4f4f5;
    --muted: #8e8e9a;
    --crimson: #dc2626;
    --crimson-glow: rgba(220, 38, 38, 0.25);
    --crimson-soft: rgba(220, 38, 38, 0.14);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
    min-height: 100vh;
    line-height: 1.5;
  }
  /* Loading Splash Overlay */
  #loader {
    position: fixed;
    inset: 0;
    background: #070709;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    transition: opacity 0.35s ease, visibility 0.35s ease;
  }
  #loader.hidden { opacity: 0; visibility: hidden; pointer-events: none; }
  .loader-track {
    width: min(320px, 76vw);
    height: 3px;
    background: #1f1f26;
    border-radius: 99px;
    overflow: hidden;
    margin-bottom: 16px;
  }
  .loader-fill {
    height: 100%;
    width: 35%;
    background: linear-gradient(90deg, #991b1b, #ef4444);
    box-shadow: 0 0 12px var(--crimson);
    border-radius: 99px;
    animation: loadBar 0.85s ease-out forwards;
  }
  @keyframes loadBar {
    0% { width: 15%; }
    60% { width: 78%; }
    100% { width: 100%; }
  }
  .loader-text {
    font-size: 11px;
    letter-spacing: 0.28em;
    color: var(--muted);
    font-weight: 600;
  }
  /* Top Navbar */
  .topbar {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 12px 16px;
    background: rgba(13, 13, 17, 0.92);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
  }
  .brand-group { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .guild-avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: var(--surface-2); border: 1px solid var(--border);
    display: grid; place-items: center; font-weight: 700; font-size: 13px;
    overflow: hidden; flex-shrink: 0;
  }
  .guild-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .guild-title {
    font-size: 14px; font-weight: 700; white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis; max-width: 150px;
  }
  .pill-badge {
    background: var(--crimson-soft);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.35);
    padding: 4px 10px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .icon-btn {
    background: var(--surface-2);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 7px 11px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }
  .icon-btn.danger { color: #f87171; border-color: rgba(220, 38, 38, 0.35); }
  /* Layout */
  .container { max-width: 680px; margin: 0 auto; padding: 20px 16px 64px; }
  .section-head { margin-bottom: 18px; }
  .section-head h1 {
    font-size: 20px; font-weight: 800; letter-spacing: 0.06em;
    text-transform: uppercase; margin-bottom: 4px;
  }
  .section-head p { font-size: 13px; color: var(--muted); }
  /* Tabs */
  .tabs { display: flex; gap: 8px; margin-bottom: 18px; }
  .tab-btn {
    flex: 1; padding: 10px; border-radius: 10px;
    background: var(--surface); border: 1px solid var(--border);
    color: var(--muted); font-weight: 700; font-size: 12px;
    letter-spacing: 0.06em; text-transform: uppercase; cursor: pointer;
  }
  .tab-btn.active {
    background: var(--crimson-soft);
    border-color: var(--crimson);
    color: #fff;
    box-shadow: 0 0 18px var(--crimson-glow);
  }
  .tab-panel { display: none; }
  .tab-panel.active { display: block; }
  /* Cards & Controls */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 18px;
    margin-bottom: 16px;
  }
  .card-title { font-size: 16px; font-weight: 700; margin-bottom: 14px; }
  .sub-panel {
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px;
    margin-bottom: 14px;
  }
  .toggle-row {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
  }
  .toggle-label { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; letter-spacing: 0.05em; }
  .free-tag {
    font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 5px;
    background: rgba(255,255,255,0.08); color: var(--muted);
  }
  .help-text { font-size: 12.5px; color: var(--muted); margin-top: 8px; }
  /* Switch */
  .switch { position: relative; display: inline-block; width: 44px; height: 24px; flex-shrink: 0; }
  .switch input { opacity: 0; width: 0; height: 0; }
  .slider {
    position: absolute; cursor: pointer; inset: 0;
    background: #2b2b36; border-radius: 99px; transition: 0.2s;
  }
  .slider::before {
    content: ""; position: absolute; height: 18px; width: 18px;
    left: 3px; bottom: 3px; background: #fff; border-radius: 50%; transition: 0.2s;
  }
  .switch input:checked + .slider { background: var(--crimson); box-shadow: 0 0 10px var(--crimson-glow); }
  .switch input:checked + .slider::before { transform: translateX(20px); }
  /* Form Fields */
  .field { margin-top: 14px; }
  .field label { display: block; font-size: 12.5px; font-weight: 600; color: #d4d4d8; margin-bottom: 6px; }
  input[type="number"], select, textarea {
    width: 100%; background: #0c0c10; color: var(--text);
    border: 1px solid var(--border); border-radius: 10px;
    padding: 11px 12px; font-size: 14px; outline: none;
  }
  input[type="number"]:focus, select:focus, textarea:focus {
    border-color: var(--crimson);
    box-shadow: 0 0 0 2px var(--crimson-glow);
  }
  .btn-primary {
    width: 100%; padding: 13px; border: none; border-radius: 10px;
    background: linear-gradient(135deg, #dc2626, #991b1b);
    color: #fff; font-size: 14px; font-weight: 700; letter-spacing: 0.04em;
    cursor: pointer; box-shadow: 0 6px 20px var(--crimson-glow);
  }
  .btn-primary:active { transform: scale(0.99); }
  .toast {
    background: rgba(22, 163, 74, 0.15); border: 1px solid rgba(34, 197, 94, 0.4);
    color: #86efac; padding: 10px 14px; border-radius: 10px;
    font-size: 13px; font-weight: 600; margin-bottom: 16px;
  }
  .server-card {
    display: flex; align-items: center; justify-content: space-between;
    background: var(--surface); border: 1px solid var(--border);
    padding: 14px 16px; border-radius: 12px; margin-bottom: 10px;
    text-decoration: none; color: var(--text);
  }
  .server-card:hover { border-color: var(--crimson); }
`;

function layout(title, body, topbarHtml = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>${BASE_STYLES}</style>
</head>
<body>
  <div id="loader">
    <div class="loader-track"><div class="loader-fill"></div></div>
    <div class="loader-text">LOADING DASHBOARD</div>
  </div>
  ${topbarHtml}
  <main class="container">${body}</main>
  <script>
    window.addEventListener("load", () => {
      setTimeout(() => document.getElementById("loader")?.classList.add("hidden"), 450);
    });
  </script>
</body>
</html>`;
}

export function loginPage({ botName = "System Bot", ready = true } = {}) {
  const body = `
    <div class="card" style="margin-top: 12vh; text-align: center; padding: 28px 20px;">
      <div class="pill-badge" style="display:inline-block; margin-bottom: 12px;">CONTROL PANEL</div>
      <h1 style="font-size: 22px; font-weight: 800; margin-bottom: 8px;">${escapeHtml(botName)}</h1>
      <p style="font-size: 13.5px; color: var(--muted); margin-bottom: 22px;">
        Anti-raid defense, server security, welcome messages, and audit logging.
      </p>
      ${
        ready
          ? `<a href="/login" class="btn-primary" style="display:block; text-decoration:none;">Sign in with Discord</a>`
          : `<p style="color:#f87171; font-size:13px;">Missing DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, or web address.</p>`
      }
    </div>`;
  return layout(`${botName} — Login`, body);
}

export function serversPage({ user, guilds = [] }) {
  const topbar = `
    <header class="topbar">
      <div class="brand-group">
        <span class="pill-badge">DASHBOARD</span>
        <span class="guild-title">${escapeHtml(user?.username || "Admin")}</span>
      </div>
      <form method="POST" action="/logout"><button class="icon-btn danger" type="submit">Sign out</button></form>
    </header>`;

  const list = guilds.length
    ? guilds
        .map(
          (g) => `
      <a class="server-card" href="/guild/${escapeHtml(g.id)}">
        <div class="brand-group">
          <div class="guild-avatar">${escapeHtml((g.name || "S")[0])}</div>
          <div>
            <div style="font-weight:700; font-size:14.5px;">${escapeHtml(g.name)}</div>
            <div style="font-size:12px; color:var(--muted);">Manage Security & Modules</div>
          </div>
        </div>
        <span style="color:#f87171; font-weight:700;">&rarr;</span>
      </a>`
        )
        .join("")
    : `<div class="card"><p style="color:var(--muted); font-size:13.5px;">No mutual servers found where you have Manage Server / Administrator permissions.</p></div>`;

  return layout(
    "Select Server",
    `<div class="section-head"><h1>Your Servers</h1><p>Select a server to configure protection and modules.</p></div>${list}`,
    topbar
  );
}

export function guildPage({ guild, channels = [], roles = [], settings, saved = false }) {
  const sec = settings.security;

  const topbar = `
    <header class="topbar">
      <div class="brand-group">
        <a href="/servers" class="icon-btn" title="All Servers">&#9776;</a>
        <div class="guild-avatar">${escapeHtml((guild.name || "S")[0])}</div>
        <span class="guild-title">${escapeHtml(guild.name)}</span>
      </div>
      <div class="brand-group">
        <span class="pill-badge" id="active-pill">SECURITY</span>
        <form method="POST" action="/logout"><button class="icon-btn danger" type="submit">Exit</button></form>
      </div>
    </header>`;

  const channelOptions = (selectedId) =>
    [`<option value="">Off</option>`]
      .concat(
        channels.map(
          (c) =>
            `<option value="${escapeHtml(c.id)}" ${c.id === selectedId ? "selected" : ""}>#${escapeHtml(c.name)}</option>`
        )
      )
      .join("");

  const roleOptions = (selectedId) =>
    [`<option value="">Pick a quarantine role...</option>`]
      .concat(
        roles.map(
          (r) =>
            `<option value="${escapeHtml(r.id)}" ${r.id === selectedId ? "selected" : ""}>@${escapeHtml(r.name)}</option>`
        )
      )
      .join("");

  const body = `
    ${saved ? `<div class="toast">&#10003; Configuration saved and applied to ${escapeHtml(guild.name)}.</div>` : ""}

    <div class="tabs">
      <button type="button" class="tab-btn active" data-tab="security">Security</button>
      <button type="button" class="tab-btn" data-tab="general">Welcome & Logs</button>
    </div>

    <form method="POST" action="/guild/${escapeHtml(guild.id)}">
      <!-- SECURITY TAB -->
      <div class="tab-panel active" id="tab-security">
        <div class="section-head">
          <h1>SECURITY</h1>
          <p>Anti-raid join defense and anti-nuke protection against rogue admins</p>
        </div>

        <div class="card">
          <div class="card-title">Anti-Raid &amp; Anti-Nuke</div>

          <div class="sub-panel">
            <div class="toggle-row">
              <div class="toggle-label">
                <span style="color:#f87171;">&#128737;</span>
                <span>ANTI-RAID</span>
                <span class="free-tag">FREE</span>
              </div>
              <label class="switch">
                <input type="checkbox" name="antiRaidEnabled" ${sec.antiRaidEnabled ? "checked" : ""} />
                <span class="slider"></span>
              </label>
            </div>
            <p class="help-text">Defends against mass fake-account join bursts. Automatically triggers mitigation when threshold is exceeded.</p>
          </div>

          <div class="field">
            <label>Join burst count</label>
            <input type="number" name="burstCount" min="2" max="100" value="${escapeHtml(sec.burstCount)}" />
          </div>

          <div class="field">
            <label>In window (seconds)</label>
            <input type="number" name="windowSeconds" min="2" max="300" value="${escapeHtml(sec.windowSeconds)}" />
          </div>

          <div class="field">
            <label>Response</label>
            <select name="response">
              <option value="kick" ${sec.response === "kick" ? "selected" : ""}>Kick offenders</option>
              <option value="ban" ${sec.response === "ban" ? "selected" : ""}>Ban offenders</option>
              <option value="quarantine" ${sec.response === "quarantine" ? "selected" : ""}>Assign Quarantine Role</option>
              <option value="lockdown" ${sec.response === "lockdown" ? "selected" : ""}>Lockdown Verification</option>
            </select>
          </div>

          <div class="field">
            <label>Quarantine role (for Quarantine response)</label>
            <select name="quarantineRoleId">${roleOptions(sec.quarantineRoleId)}</select>
          </div>

          <div class="field">
            <label>Lockdown duration (minutes)</label>
            <input type="number" name="lockdownMinutes" min="1" max="1440" value="${escapeHtml(sec.lockdownMinutes)}" />
          </div>

          <div class="sub-panel" style="margin-top: 16px; margin-bottom: 0;">
            <div class="toggle-row">
              <div class="toggle-label">
                <span style="color:#f87171;">&#128100;</span>
                <span>NEW-ACCOUNT AGE GATE</span>
              </div>
              <label class="switch">
                <input type="checkbox" name="newAccountGateEnabled" ${sec.newAccountGateEnabled ? "checked" : ""} />
                <span class="slider"></span>
              </label>
            </div>
            <div class="field">
              <label>Minimum account age (days)</label>
              <input type="number" name="minAccountAgeDays" min="1" max="365" value="${escapeHtml(sec.minAccountAgeDays)}" />
            </div>
          </div>
        </div>
      </div>

      <!-- WELCOME & LOGS TAB -->
      <div class="tab-panel" id="tab-general">
        <div class="section-head">
          <h1>WELCOME &amp; LOGS</h1>
          <p>Automated member greetings and server audit logging</p>
        </div>

        <div class="card">
          <div class="card-title">Welcome Message</div>
          <div class="field" style="margin-top:0;">
            <label>Welcome Channel</label>
            <select name="welcomeChannelId">${channelOptions(settings.welcomeChannelId)}</select>
          </div>
          <div class="field">
            <label>Message Template</label>
            <textarea name="welcomeMessage" rows="3">${escapeHtml(settings.welcomeMessage)}</textarea>
            <p class="help-text">Variables: {user}, {username}, {server}, {count}</p>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Audit Log Channel</div>
          <div class="field" style="margin-top:0;">
            <label>Log Channel (joins, leaves, anti-raid alerts)</label>
            <select name="logChannelId">${channelOptions(settings.logChannelId)}</select>
          </div>
        </div>
      </div>

      <button type="submit" class="btn-primary">Save Changes</button>
    </form>

    <script>
      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
          document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
          btn.classList.add("active");
          document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
          document.getElementById("active-pill").textContent = btn.textContent.toUpperCase();
        });
      });
    </script>`;

  return layout(`${guild.name} — Dashboard`, body, topbar);
}
