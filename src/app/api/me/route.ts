import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import getDb from "@/lib/db";

interface SubscriptionRow {
  id: number;
  status: string;
  started_at: string;
  plan_name: string;
  price_cents: number;
  interval: string;
}

interface ServiceRequestRow {
  id: number;
  title: string;
  priority: string;
  status: string;
  created_at: string;
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();

  const subscription = db
    .prepare(
      `SELECT s.id, s.status, s.started_at, p.name as plan_name, p.price_cents, p.interval
       FROM subscriptions s JOIN plans p ON s.plan_id = p.id
       WHERE s.user_id = ? AND s.status = 'active'
       ORDER BY s.started_at DESC LIMIT 1`
    )
    .get(session.userId) as SubscriptionRow | undefined;

  const serviceRequests = db
    .prepare(
      `SELECT id, title, priority, status, created_at FROM service_requests
       WHERE user_id = ? ORDER BY created_at DESC LIMIT 10`
    )
    .all(session.userId) as ServiceRequestRow[];

  return NextResponse.json({
    user: { name: session.name, email: session.email },
    subscription: subscription || null,
    serviceRequests,
  });
}
