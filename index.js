import crypto from "node:crypto";
import path from "node:path";
import express from "express";
import { ChannelType, Client, GatewayIntentBits, PermissionsBitField } from "discord.js";
import { authorizeUrl, checkState, makeState, manageableGuilds, redirectUri } from "./src/oauth.js";
import { Sessions, readCookie } from "./src/session.js";
import { SettingsStore, renderWelcome, resolveDataDir } from "./src/settings.js";
import { guildPage, loginPage, serversPage } from "./src/views.js";

const PORT = Number(process.env.PORT || 8080);
const BOT_TOKEN = process.env.DISCORD_TOKEN || process.env.DISCORD_BOT_TOKEN || process.env.BOT_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const PUBLIC_URL =
  process.env.PUBLIC_URL ||
  process.env.WEB_ADDRESS ||
  "https://system-bot-6ede.fadehost.app";

const dataDir = resolveDataDir();
const store = new SettingsStore(path.join(dataDir, "settings.json"));
const sessions = new Sessions(SESSION_SECRET);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Track recent joins per guild for Anti-Raid burst detection
const joinHistory = new Map(); // guildId -> number[] (timestamps)

async function sendLog(guild, content) {
  const cfg = store.get(guild.id);
  if (!cfg.logChannelId) return;
  const ch = guild.channels.cache.get(cfg.logChannelId);
  if (ch?.isTextBased()) {
    await ch.send({ content }).catch(() => {});
  }
}

client.on("guildMemberAdd", async (member) => {
  const guild = member.guild;
  const cfg = store.get(guild.id);
  const sec = cfg.security;

  // 1. New-Account Age Gate
  if (sec.newAccountGateEnabled) {
    const ageDays = (Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24);
    if (ageDays < sec.minAccountAgeDays) {
      await member.kick(`Anti-Raid Age Gate: Account younger than ${sec.minAccountAgeDays} days`).catch(() => {});
      await sendLog(guild, `🛡️ **Age Gate Triggered:** Kicked **${member.user.tag}** (${ageDays.toFixed(1)}d old).`);
      return;
    }
  }

  // 2. Anti-Raid Join Burst Detection
  if (sec.antiRaidEnabled) {
    const now = Date.now();
    const windowMs = sec.windowSeconds * 1000;
    const timestamps = (joinHistory.get(guild.id) || []).filter((t) => now - t <= windowMs);
    timestamps.push(now);
    joinHistory.set(guild.id, timestamps);

    if (timestamps.length >= sec.burstCount) {
      if (sec.response === "ban") {
        await member.ban({ reason: "Anti-Raid Burst Protection" }).catch(() => {});
      } else if (sec.response === "quarantine" && sec.quarantineRoleId) {
        await member.roles.add(sec.quarantineRoleId, "Anti-Raid Quarantine").catch(() => {});
      } else {
        await member.kick("Anti-Raid Burst Protection").catch(() => {});
      }
      await sendLog(
        guild,
        `🚨 **Anti-Raid Triggered:** **${member.user.tag}** actioned (\`${sec.response}\`) — ${timestamps.length} joins in ${sec.windowSeconds}s.`
      );
      return;
    }
  }

  // 3. Welcome Message
  if (cfg.welcomeChannelId) {
    const ch = guild.channels.cache.get(cfg.welcomeChannelId);
    if (ch?.isTextBased()) {
      const msg = renderWelcome(cfg.welcomeMessage, {
        user: `<@${member.id}>`,
        username: member.user.username,
        server: guild.name,
        count: guild.memberCount,
      });
      await ch.send({ content: msg }).catch(() => {});
    }
  }

  await sendLog(guild, `📥 **Member Joined:** ${member.user.tag} (<@${member.id}>)`);
});

client.on("guildMemberRemove", async (member) => {
  await sendLog(member.guild, `📤 **Member Left:** ${member.user.tag}`);
});

const app = express();
app.use(express.urlencoded({ extended: true }));

function getSession(req) {
  const sid = readCookie(req.headers.cookie || "", "sid");
  return sid ? sessions.get(sid) : null;
}

app.get("/health", (_req, res) => res.status(200).send("OK"));

app.get("/", (req, res) => {
  const sess = getSession(req);
  if (sess) return res.redirect("/servers");
  const callback = redirectUri(PUBLIC_URL);
  res.send(
    loginPage({
      botName: client.user?.username || "System Bot",
      ready: Boolean(CLIENT_ID && CLIENT_SECRET && callback),
    })
  );
});

app.get("/login", (_req, res) => {
  const callback = redirectUri(PUBLIC_URL);
  const state = makeState(SESSION_SECRET);
  res.setHeader("Set-Cookie", `oauth_state=${state}; HttpOnly; Path=/; SameSite=Lax`);
  res.redirect(authorizeUrl({ clientId: CLIENT_ID, redirectUri: callback, state }));
});

app.get("/auth/callback", async (req, res) => {
  const { code, state } = req.query;
  const savedState = readCookie(req.headers.cookie || "", "oauth_state");
  if (!code || !state || state !== savedState || !checkState(SESSION_SECRET, String(state))) {
    return res.status(400).send("Invalid OAuth state.");
  }

  const callback = redirectUri(PUBLIC_URL);
  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: "authorization_code",
      code: String(code),
      redirect_uri: callback,
    }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) return res.status(401).send("Discord OAuth failed.");

  const headers = { Authorization: `Bearer ${tokenData.access_token}` };
  const [user, userGuilds] = await Promise.all([
    fetch("https://discord.com/api/users/@me", { headers }).then((r) => r.json()),
    fetch("https://discord.com/api/users/@me/guilds", { headers }).then((r) => r.json()),
  ]);

  const sid = sessions.create({ user, guilds: Array.isArray(userGuilds) ? userGuilds : [] });
  res.setHeader("Set-Cookie", `sid=${sid}; HttpOnly; Path=/; SameSite=Lax`);
  res.redirect("/servers");
});

app.post("/logout", (req, res) => {
  const sid = readCookie(req.headers.cookie || "", "sid");
  if (sid) sessions.delete(sid);
  res.setHeader("Set-Cookie", "sid=; HttpOnly; Path=/; Max-Age=0");
  res.redirect("/");
});

app.get("/servers", (req, res) => {
  const sess = getSession(req);
  if (!sess) return res.redirect("/");
  const mutual = manageableGuilds(sess.guilds).filter((g) => client.guilds.cache.has(g.id));
  res.send(serversPage({ user: sess.user, guilds: mutual }));
});

app.get("/guild/:id", (req, res) => {
  const sess = getSession(req);
  if (!sess) return res.redirect("/");
  const guild = client.guilds.cache.get(req.params.id);
  const allowed = manageableGuilds(sess.guilds).some((g) => g.id === req.params.id);
  if (!guild || !allowed) return res.status(403).send("Forbidden");

  const channels = [...guild.channels.cache.values()]
    .filter((c) => c.type === ChannelType.GuildText)
    .map((c) => ({ id: c.id, name: c.name }));

  const roles = [...guild.roles.cache.values()]
    .filter((r) => !r.managed && r.id !== guild.id)
    .sort((a, b) => b.position - a.position)
    .map((r) => ({ id: r.id, name: r.name }));

  res.send(
    guildPage({
      guild: { id: guild.id, name: guild.name },
      channels,
      roles,
      settings: store.get(guild.id),
      saved: req.query.saved === "1",
    })
  );
});

app.post("/guild/:id", (req, res) => {
  const sess = getSession(req);
  if (!sess) return res.redirect("/");
  const guild = client.guilds.cache.get(req.params.id);
  const allowed = manageableGuilds(sess.guilds).some((g) => g.id === req.params.id);
  if (!guild || !allowed) return res.status(403).send("Forbidden");

  store.set(guild.id, {
    welcomeChannelId: req.body.welcomeChannelId,
    welcomeMessage: req.body.welcomeMessage,
    logChannelId: req.body.logChannelId,
    security: {
      antiRaidEnabled: req.body.antiRaidEnabled === "on",
      burstCount: req.body.burstCount,
      windowSeconds: req.body.windowSeconds,
      response: req.body.response,
      quarantineRoleId: req.body.quarantineRoleId,
      lockdownMinutes: req.body.lockdownMinutes,
      newAccountGateEnabled: req.body.newAccountGateEnabled === "on",
      minAccountAgeDays: req.body.minAccountAgeDays,
    },
  });

  res.redirect(`/guild/${guild.id}?saved=1`);
});

client.once("ready", () => {
  console.log(`[bot] logged in as ${client.user.tag}`);
});

app.listen(PORT, () => {
  console.log(`[dashboard] listening on ${PORT}`);
});

if (BOT_TOKEN) client.login(BOT_TOKEN);
