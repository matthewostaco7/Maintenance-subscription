import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_PATH = path.join(process.cwd(), "data", "maintenance.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (db) return db;

  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  initSchema(db);
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      interval TEXT NOT NULL DEFAULT 'month',
      description TEXT,
      features TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      plan_id INTEGER NOT NULL REFERENCES plans(id),
      status TEXT NOT NULL DEFAULT 'active',
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      renewed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const planCount = (db.prepare("SELECT COUNT(*) as c FROM plans").get() as { c: number }).c;
  if (planCount === 0) {
    const insert = db.prepare(
      "INSERT INTO plans (name, price_cents, interval, description, features) VALUES (?, ?, ?, ?, ?)"
    );
    insert.run(
      "Basic",
      2999,
      "month",
      "Essential maintenance for small homes",
      JSON.stringify([
        "1 service visit per month",
        "HVAC filter replacement",
        "Basic plumbing inspection",
        "Email support",
      ])
    );
    insert.run(
      "Standard",
      5999,
      "month",
      "Comprehensive care for family homes",
      JSON.stringify([
        "2 service visits per month",
        "HVAC + electrical inspection",
        "Plumbing & leak detection",
        "Priority phone support",
        "Annual deep clean",
      ])
    );
    insert.run(
      "Premium",
      9999,
      "month",
      "All-inclusive protection for large homes",
      JSON.stringify([
        "Unlimited service visits",
        "Full home systems coverage",
        "24/7 emergency response",
        "Dedicated account manager",
        "Annual deep clean + pest control",
        "Appliance maintenance included",
      ])
    );
  }
}

export default getDb;
