import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import type { QrCode, Scan, User } from "@/lib/types";

const rawPath = process.env.DATABASE_PATH || "./data/app.db";
const databasePath = path.isAbsolute(rawPath)
  ? rawPath
  : path.join(process.cwd(), rawPath);

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const globalForDb = globalThis as unknown as { qrDatabase?: Database.Database };
export const db = globalForDb.qrDatabase ?? new Database(databasePath);

if (process.env.NODE_ENV !== "production") {
  globalForDb.qrDatabase = db;
}

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS qr_codes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    destination TEXT NOT NULL,
    config_json TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    scan_count INTEGER NOT NULL DEFAULT 0,
    last_scan_at TEXT,
    color TEXT NOT NULL DEFAULT '#102F2A',
    background_color TEXT NOT NULL DEFAULT '#FFFFFF',
    logo_data TEXT,
    expires_at TEXT,
    category TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    qr_code_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    user_agent TEXT,
    browser TEXT NOT NULL DEFAULT 'Desconhecido',
    device TEXT NOT NULL DEFAULT 'Desconhecido',
    ip_hash TEXT,
    referer TEXT,
    FOREIGN KEY (qr_code_id) REFERENCES qr_codes(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_qr_codes_user ON qr_codes(user_id);
  CREATE INDEX IF NOT EXISTS idx_qr_codes_slug ON qr_codes(slug);
  CREATE INDEX IF NOT EXISTS idx_scans_qr_code ON scans(qr_code_id);
  CREATE INDEX IF NOT EXISTS idx_scans_created ON scans(created_at);
`);

export function getUserByEmail(email: string) {
  return db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase()) as (User & { password_hash: string }) | undefined;
}

export function getUserById(id: string) {
  return db
    .prepare("SELECT id, name, email, created_at FROM users WHERE id = ?")
    .get(id) as User | undefined;
}

export function getQrById(id: string, userId?: string) {
  if (userId) {
    return db
      .prepare("SELECT * FROM qr_codes WHERE id = ? AND user_id = ?")
      .get(id, userId) as QrCode | undefined;
  }
  return db
    .prepare("SELECT * FROM qr_codes WHERE id = ?")
    .get(id) as QrCode | undefined;
}

export function getQrBySlug(slug: string) {
  return db
    .prepare("SELECT * FROM qr_codes WHERE slug = ?")
    .get(slug) as QrCode | undefined;
}

export function listQrs(userId: string, limit?: number) {
  const sql = limit
    ? "SELECT * FROM qr_codes WHERE user_id = ? ORDER BY created_at DESC LIMIT ?"
    : "SELECT * FROM qr_codes WHERE user_id = ? ORDER BY created_at DESC";
  return (limit
    ? db.prepare(sql).all(userId, limit)
    : db.prepare(sql).all(userId)) as QrCode[];
}

export function listScans(qrCodeId: string, limit = 20) {
  return db
    .prepare(
      "SELECT id, qr_code_id, created_at, browser, device, referer FROM scans WHERE qr_code_id = ? ORDER BY created_at DESC LIMIT ?",
    )
    .all(qrCodeId, limit) as Scan[];
}
