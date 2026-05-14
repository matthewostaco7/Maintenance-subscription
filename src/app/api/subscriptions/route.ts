import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import getDb from "@/lib/db";

interface PlanRow {
  id: number;
  name: string;
  price_cents: number;
  interval: string;
  description: string;
  features: string;
}

export async function GET() {
  const db = getDb();
  const plans = db.prepare("SELECT * FROM plans ORDER BY price_cents ASC").all() as PlanRow[];
  return NextResponse.json(
    plans.map((p) => ({ ...p, features: JSON.parse(p.features) }))
  );
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { planId } = await req.json();
  if (!planId) return NextResponse.json({ error: "planId required" }, { status: 400 });

  const db = getDb();
  const plan = db.prepare("SELECT id FROM plans WHERE id = ?").get(planId);
  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  db.prepare("UPDATE subscriptions SET status = 'cancelled' WHERE user_id = ? AND status = 'active'").run(
    session.userId
  );

  const result = db
    .prepare("INSERT INTO subscriptions (user_id, plan_id) VALUES (?, ?)")
    .run(session.userId, planId);

  return NextResponse.json({ subscriptionId: result.lastInsertRowid });
}
