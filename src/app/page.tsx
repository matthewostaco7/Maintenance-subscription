import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getSession } from "@/lib/auth";

const BENEFITS = [
  {
    icon: "🔧",
    title: "Professional Technicians",
    body: "Vetted, certified experts for every trade — plumbing, HVAC, electrical, and more.",
  },
  {
    icon: "📅",
    title: "Scheduled Visits",
    body: "Regular maintenance visits planned around your schedule so nothing slips.",
  },
  {
    icon: "🚨",
    title: "Emergency Response",
    body: "Priority emergency call-outs for Premium subscribers, day or night.",
  },
  {
    icon: "💰",
    title: "Transparent Pricing",
    body: "One flat monthly fee. No hidden charges, no surprise invoices.",
  },
];

export default async function HomePage() {
  const session = await getSession();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={session} />

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl font-extrabold leading-tight mb-6">
            Home maintenance, sorted — every month.
          </h1>
          <p className="text-blue-100 text-xl mb-10 max-w-xl mx-auto">
            Subscribe to HomeGuard and get professional upkeep for your home on autopilot.
            No more chasing contractors.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/plans"
              className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition text-lg"
            >
              See our plans
            </Link>
            {!session && (
              <Link
                href="/register"
                className="border border-white text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition text-lg"
              >
                Create free account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why homeowners choose HomeGuard
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {BENEFITS.map((b) => (
              <div key={b.title} className="text-center">
                <div className="text-4xl mb-4">{b.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{b.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to get started?</h2>
          <p className="text-gray-500 mb-8">
            Join hundreds of homeowners who sleep better knowing their home is looked after.
          </p>
          <Link
            href={session ? "/dashboard" : "/register"}
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl transition text-lg"
          >
            {session ? "Go to dashboard" : "Start your subscription"}
          </Link>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 text-sm text-center py-8">
        © {new Date().getFullYear()} HomeGuard. All rights reserved.
      </footer>
    </div>
  );
}
