import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import getDb from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, description, priority = "normal" } = await req.json();
  if (!title || !description) {
    return NextResponse.json({ error: "Title and description required" }, { status: 400 });
  }
  if (!["low", "normal", "high", "urgent"].includes(priority)) {
    return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
  }

  const db = getDb();

  const sub = db
    .prepare("SELECT id FROM subscriptions WHERE user_id = ? AND status = 'active'")
    .get(session.userId);
  if (!sub) {
    return NextResponse.json({ error: "Active subscription required" }, { status: 403 });
  }

  const result = db
    .prepare(
      "INSERT INTO service_requests (user_id, title, description, priority) VALUES (?, ?, ?, ?)"
    )
    .run(session.userId, title, description, priority);

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
