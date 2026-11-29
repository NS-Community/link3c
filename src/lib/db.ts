import { promises as fs } from "node:fs";
import path from "node:path";
import { defaultSettings, normalizeBlock } from "./blocks";
import { makeSeed, seedPasswordHash } from "./seed";
import type { Database, Profile, User } from "./types";

/**
 * 存储层：三种后端共用一套数据结构。
 * - kv：配置了 Upstash / Vercel KV 时，线上写入可持久化。
 * - file：本地开发与自建 Node 主机，写入 .data/store.json。
 * - memory：Vercel 上未配置 KV 时的兜底，只读演示。
 */
const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const KV_KEY = "link3c:store";
const DATA_FILE = process.env.DATA_FILE || path.join(process.cwd(), ".data", "store.json");

export type StorageMode = "kv" | "file" | "memory";

export const storageMode: StorageMode = KV_URL && KV_TOKEN ? "kv" : process.env.VERCEL ? "memory" : "file";

let memoryCache: Database | null = null;

async function kvRequest(command: string, body?: string) {
  const res = await fetch(`${KV_URL}/${command}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${KV_TOKEN}`, "Content-Type": "text/plain" },
    body,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV ${command} failed: ${res.status}`);
  return (await res.json()) as { result: string | null };
}

async function readKV(): Promise<Database | null> {
  try {
    const { result } = await kvRequest(`get/${KV_KEY}`);
    return result ? (JSON.parse(result) as Database) : null;
  } catch {
    return null;
  }
}

async function writeKV(db: Database): Promise<void> {
  await kvRequest(`set/${KV_KEY}`, JSON.stringify(db));
}

async function readFileStore(): Promise<Database | null> {
  try {
    const raw = await fs.readFile(/* turbopackIgnore: true */ DATA_FILE, "utf8");
    return JSON.parse(raw) as Database;
  } catch {
    return null;
  }
}

async function writeFileStore(db: Database): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await fs.writeFile(/* turbopackIgnore: true */ tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(/* turbopackIgnore: true */ tmp, DATA_FILE);
}

const DEFAULT_PROFILE: Profile = {
  name: "",
  role: "",
  bio: "",
  location: "",
  avatar: "",
  cover: "",
  tags: [],
  shareText: "",
  footer: "link3c · 自助链接页",
  seoTitle: "",
  seoDescription: "",
  theme: { accent: "moss", tone: "paper", radius: 10 },
};

function normalizeUser(user: User): User {
  const legacy = (user as unknown as { links?: unknown }).links;
  const blocksSource = Array.isArray(user.blocks) && user.blocks.length > 0 ? user.blocks : Array.isArray(legacy) ? legacy : [];
  return {
    ...user,
    passwordHash: user.passwordHash || seedPasswordHash("link3c"),
    profile: {
      ...DEFAULT_PROFILE,
      ...user.profile,
      name: user.profile?.name || user.slug,
      tags: Array.isArray(user.profile?.tags) ? user.profile.tags.slice(0, 6) : [],
      theme: { ...DEFAULT_PROFILE.theme, ...user.profile?.theme },
    },
    blocks: blocksSource
      .slice(0, 200)
      .map((item, index) => normalizeBlock(item as Parameters<typeof normalizeBlock>[0], index))
      .sort((a, b) => a.order - b.order),
    socials: (user.socials || []).slice().sort((a, b) => a.order - b.order),
    shorts: (user.shorts || []).slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    submissions: (user.submissions || []).slice(0, 500),
    settings: {
      ...defaultSettings(),
      ...user.settings,
      popup: { ...defaultSettings().popup, ...user.settings?.popup },
    },
    stats: {
      days: user.stats?.days || {},
      referrers: user.stats?.referrers || {},
      devices: user.stats?.devices || {},
    },
  };
}

function normalize(db: Database): Database {
  // 旧版本是单主页结构，没有 users 字段，直接换成新的示例数据。
  if (!Array.isArray(db.users) || db.users.length === 0) return makeSeed();
  return { version: 3, users: db.users.map(normalizeUser), updatedAt: db.updatedAt };
}

async function load(): Promise<Database> {
  if (storageMode === "kv") {
    const db = await readKV();
    if (db) {
      const shaped = normalize(db);
      if (!Array.isArray(db.users) || db.users.length === 0) await writeKV(shaped);
      return shaped;
    }
    const seed = makeSeed();
    await writeKV(seed);
    return seed;
  }
  if (storageMode === "memory") {
    if (!memoryCache) memoryCache = makeSeed();
    return memoryCache;
  }
  const db = await readFileStore();
  if (db) {
    const shaped = normalize(db);
    if (!Array.isArray(db.users) || db.users.length === 0) await writeFileStore(shaped);
    return shaped;
  }
  const seed = makeSeed();
  await writeFileStore(seed);
  return seed;
}

async function persist(db: Database): Promise<void> {
  if (storageMode === "kv") {
    await writeKV(db);
    return;
  }
  if (storageMode === "memory") {
    memoryCache = db;
    return;
  }
  await writeFileStore(db);
}

export async function getDB(): Promise<Database> {
  return load();
}

let writeChain: Promise<unknown> = Promise.resolve();

/** 串行化的读改写，避免同一进程内并发写互相覆盖。 */
export function mutate<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = writeChain.then(async () => {
    const db = await load();
    const result = await fn(db);
    db.updatedAt = new Date().toISOString();
    await persist(db);
    return result;
  });
  writeChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function canPersist(): boolean {
  return storageMode !== "memory";
}
