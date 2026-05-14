"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import PlanCard from "@/components/PlanCard";

interface Plan {
  id: number;
  name: string;
  price_cents: number;
  interval: string;
  description: string;
  features: string[];
}

interface MeData {
  user: { name: string; email: string };
  subscription: { plan_id?: number; id?: number } | null;
}

export default function PlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [me, setMe] = useState<MeData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/subscriptions").then((r) => r.json()).then(setPlans);
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then(setMe);
  }, []);

  async function handleSelect(planId: number) {
    if (!me) {
      router.push("/register");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/dashboard");
    }
  }

  const currentPlanId = me?.subscription
    ? (me.subscription as { plan_id?: number }).plan_id ?? null
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={me?.user ?? null} />
      <main className="flex-1 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
              Simple, transparent pricing
            </h1>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Pick the plan that fits your home. Switch or cancel anytime.
            </p>
          </div>
          {loading && (
            <p className="text-center text-blue-600 mb-6 font-medium">Updating subscription…</p>
          )}
          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            {plans.map((plan, i) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                featured={i === 1}
                currentPlanId={currentPlanId}
                onSelect={handleSelect}
                isLoggedIn={!!me}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
