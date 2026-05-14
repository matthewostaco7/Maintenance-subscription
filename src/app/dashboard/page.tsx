"use client";
import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";

interface ServiceRequest {
  id: number;
  title: string;
  priority: string;
  status: string;
  created_at: string;
}

interface Subscription {
  id: number;
  status: string;
  started_at: string;
  plan_name: string;
  price_cents: number;
  interval: string;
}

interface MeData {
  user: { name: string; email: string };
  subscription: Subscription | null;
  serviceRequests: ServiceRequest[];
}

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-gray-100 text-gray-600",
  normal: "bg-blue-100 text-blue-700",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-red-100 text-red-700",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-yellow-100 text-yellow-700",
  "in-progress": "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-700",
};

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<MeData | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const res = await fetch("/api/me");
    if (!res.ok) {
      router.push("/login");
      return;
    }
    setData(await res.json());
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/service-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        priority: form.get("priority"),
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      setShowForm(false);
      (e.target as HTMLFormElement).reset();
      load();
    } else {
      const d = await res.json();
      setFormError(d.error || "Failed to submit");
    }
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const { user, subscription, serviceRequests } = data;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar user={user} />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">
          Welcome back, {user.name.split(" ")[0]}!
        </h1>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Subscription card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Current Subscription
            </h2>
            {subscription ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl font-extrabold text-gray-900">
                    {subscription.plan_name}
                  </span>
                  <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded-full">
                    Active
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-1">
                  ${(subscription.price_cents / 100).toFixed(2)}/{subscription.interval}
                </p>
                <p className="text-gray-400 text-xs">
                  Since {new Date(subscription.started_at).toLocaleDateString()}
                </p>
                <Link
                  href="/plans"
                  className="inline-block mt-4 text-sm text-blue-600 hover:underline font-medium"
                >
                  Change plan →
                </Link>
              </>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-500 text-sm mb-4">You have no active subscription.</p>
                <Link
                  href="/plans"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
                >
                  Browse plans
                </Link>
              </div>
            )}
          </div>

          {/* Stats card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Service Requests
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total", count: serviceRequests.length, color: "text-gray-900" },
                {
                  label: "Open",
                  count: serviceRequests.filter((r) => r.status === "open").length,
                  color: "text-yellow-600",
                },
                {
                  label: "Resolved",
                  count: serviceRequests.filter((r) => r.status === "resolved").length,
                  color: "text-green-600",
                },
              ].map(({ label, count, color }) => (
                <div key={label} className="text-center">
                  <p className={`text-3xl font-extrabold ${color}`}>{count}</p>
                  <p className="text-gray-500 text-xs mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Service requests */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Recent Service Requests</h2>
            {subscription && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
              >
                {showForm ? "Cancel" : "+ New request"}
              </button>
            )}
          </div>

          {showForm && (
            <form
              onSubmit={handleRequest}
              className="bg-gray-50 rounded-xl p-5 mb-6 space-y-4 border border-gray-200"
            >
              <h3 className="font-semibold text-gray-800">Submit a service request</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  name="title"
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Leaky kitchen tap"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  required
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Describe the issue in detail…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  name="priority"
                  defaultValue="normal"
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              {formError && <p className="text-red-600 text-sm">{formError}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2 rounded-lg transition"
              >
                {submitting ? "Submitting…" : "Submit request"}
              </button>
            </form>
          )}

          {serviceRequests.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No service requests yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {serviceRequests.map((req) => (
                <li key={req.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{req.title}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      {new Date(req.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${PRIORITY_COLORS[req.priority] || "bg-gray-100 text-gray-600"}`}
                    >
                      {req.priority}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${STATUS_COLORS[req.status] || "bg-gray-100 text-gray-600"}`}
                    >
                      {req.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
