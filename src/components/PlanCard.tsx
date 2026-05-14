"use client";

interface Plan {
  id: number;
  name: string;
  price_cents: number;
  interval: string;
  description: string;
  features: string[];
}

interface PlanCardProps {
  plan: Plan;
  featured?: boolean;
  currentPlanId?: number | null;
  onSelect?: (planId: number) => void;
  isLoggedIn?: boolean;
}

export default function PlanCard({
  plan,
  featured,
  currentPlanId,
  onSelect,
  isLoggedIn,
}: PlanCardProps) {
  const price = (plan.price_cents / 100).toFixed(2);
  const isActive = currentPlanId === plan.id;

  return (
    <div
      className={`relative flex flex-col rounded-2xl p-8 shadow-sm transition ${
        featured
          ? "bg-blue-700 text-white ring-4 ring-blue-400 scale-105"
          : "bg-white text-gray-900 border border-gray-200"
      }`}
    >
      {featured && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
          Most Popular
        </span>
      )}
      <h3 className={`text-xl font-bold mb-1 ${featured ? "text-white" : "text-gray-900"}`}>
        {plan.name}
      </h3>
      <p className={`text-sm mb-4 ${featured ? "text-blue-100" : "text-gray-500"}`}>
        {plan.description}
      </p>
      <div className="flex items-end gap-1 mb-6">
        <span className={`text-4xl font-extrabold ${featured ? "text-white" : "text-gray-900"}`}>
          ${price}
        </span>
        <span className={`text-sm mb-1 ${featured ? "text-blue-200" : "text-gray-400"}`}>
          /{plan.interval}
        </span>
      </div>
      <ul className="space-y-2 mb-8 flex-1">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <svg
              className={`w-4 h-4 mt-0.5 flex-shrink-0 ${featured ? "text-blue-200" : "text-blue-600"}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className={featured ? "text-blue-50" : "text-gray-700"}>{f}</span>
          </li>
        ))}
      </ul>
      {isActive ? (
        <div className="text-center py-2.5 rounded-xl font-semibold text-sm bg-green-100 text-green-700">
          Current Plan
        </div>
      ) : onSelect ? (
        <button
          onClick={() => onSelect(plan.id)}
          className={`py-2.5 rounded-xl font-semibold text-sm transition ${
            featured
              ? "bg-white text-blue-700 hover:bg-blue-50"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {isLoggedIn ? "Switch to this plan" : "Get started"}
        </button>
      ) : null}
    </div>
  );
}
