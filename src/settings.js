import fs from "node:fs";
import path from "node:path";

export const DEFAULT_WELCOME = "Welcome to {server}, {user}! You are member number {count}.";

export const DEFAULT_SECURITY = {
  antiRaidEnabled: false,
  burstCount: 10,
  windowSeconds: 10,
  response: "kick", // "kick" | "ban" | "quarantine" | "lockdown"
  quarantineRoleId: "",
  lockdownMinutes: 10,
  newAccountGateEnabled: false,
  minAccountAgeDays: 7,
};

export function resolveDataDir(env = process.env) {
  return env.DATA_DIR || path.join(process.cwd(), "data");
}

export function renderWelcome(template, { user, username, server, count }) {
  return String(template || DEFAULT_WELCOME)
    .replaceAll("{user}", user)
    .replaceAll("{username}", username)
    .replaceAll("{server}", server)
    .replaceAll("{count}", String(count));
}

export function cleanSettings(raw = {}) {
  const sec = raw.security || {};
  const validResponses = ["kick", "ban", "quarantine", "lockdown"];

  return {
    welcomeChannelId: typeof raw.welcomeChannelId === "string" ? raw.welcomeChannelId.trim() : "",
    welcomeMessage:
      typeof raw.welcomeMessage === "string" && raw.welcomeMessage.trim()
        ? raw.welcomeMessage.slice(0, 1000)
        : DEFAULT_WELCOME,
    logChannelId: typeof raw.logChannelId === "string" ? raw.logChannelId.trim() : "",
    security: {
      antiRaidEnabled: Boolean(sec.antiRaidEnabled),
      burstCount: Math.min(100, Math.max(2, Number(sec.burstCount) || DEFAULT_SECURITY.burstCount)),
      windowSeconds: Math.min(300, Math.max(2, Number(sec.windowSeconds) || DEFAULT_SECURITY.windowSeconds)),
      response: validResponses.includes(sec.response) ? sec.response : DEFAULT_SECURITY.response,
      quarantineRoleId: typeof sec.quarantineRoleId === "string" ? sec.quarantineRoleId.trim() : "",
      lockdownMinutes: Math.min(1440, Math.max(1, Number(sec.lockdownMinutes) || DEFAULT_SECURITY.lockdownMinutes)),
      newAccountGateEnabled: Boolean(sec.newAccountGateEnabled),
      minAccountAgeDays: Math.min(365, Math.max(1, Number(sec.minAccountAgeDays) || DEFAULT_SECURITY.minAccountAgeDays)),
    },
  };
}

export class SettingsStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = {};
    this._load();
  }

  _load() {
    try {
      if (fs.existsSync(this.filePath)) {
        this.data = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
      }
    } catch {
      this.data = {};
    }
  }

  _save() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), "utf8");
  }

  get(guildId) {
    return cleanSettings(this.data[guildId] || {});
  }

  set(guildId, next) {
    const cleaned = cleanSettings(next);
    this.data[guildId] = cleaned;
    this._save();
    return cleaned;
  }
}
