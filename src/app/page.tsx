import Link from 'next/link';
import {
  Zap,
  Users,
  Building2,
  ShieldCheck,
  Clock,
  Award,
  ArrowRight,
  Camera,
  Bell,
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F4F6]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#242933] bg-[#0B0D10]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F59E0B] flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#0B0D10]" strokeWidth={2.25} />
            </div>
            <span className="font-bold text-base tracking-tight text-[#F3F4F6]">
              PowerWatch
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#8B949E]">
            <a href="#portals" className="hover:text-[#F3F4F6] transition-colors">
              Portals
            </a>
            <a href="#workflow" className="hover:text-[#F3F4F6] transition-colors">
              Workflow
            </a>
            <a href="#sla" className="hover:text-[#F3F4F6] transition-colors">
              SLA Deadlines
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/citizen-login"
              className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0B0D10] text-sm font-semibold transition-colors"
            >
              Report Outage
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14171C] border border-[#242933] text-xs font-medium text-[#8B949E] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
            Civic Utility Accountability Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#F3F4F6] leading-[1.08]">
            Report Power Outages.
            <br />
            Get Them Fixed.{' '}
            <span className="underline decoration-[#F59E0B] decoration-4 underline-offset-8">
              Fast.
            </span>
          </h1>

          <p className="mt-6 text-lg text-[#8B949E] leading-relaxed max-w-2xl">
            Connecting residents directly with area electricity board officers.
            Every complaint is tracked against strict SLA deadlines with automatic
            escalation to higher authorities.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/auth/citizen-login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0B0D10] font-semibold text-sm transition-colors"
            >
              Report an Outage
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
            <Link
              href="/auth/dept-login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#14171C] hover:bg-[#1C2128] border border-[#242933] text-[#F3F4F6] font-medium text-sm transition-colors"
            >
              Department Portal
            </Link>
            <Link
              href="/auth/admin-login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#14171C] hover:bg-[#1C2128] border border-[#242933] text-[#8B949E] hover:text-[#F3F4F6] font-medium text-sm transition-colors"
            >
              HQ Admin
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Portals */}
      <section id="portals" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-[#242933]">
        <div className="mb-10">
          <h2 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">
            Three Connected Portals
          </h2>
          <p className="text-sm text-[#8B949E] mt-1">
            Area-routed reporting, department operations, and SLA enforcement.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              name: 'NagrikConnect',
              role: 'Citizen Portal',
              desc: 'Report outages by area with photo proof, confirm neighbor reports, track live status, and earn bill-deductible points.',
              href: '/auth/citizen-login',
              cta: 'Citizen Sign In',
              icon: Users,
            },
            {
              name: 'GridResponse',
              role: 'Electricity Department',
              desc: 'Receive area-matched complaints, update field repair status, notify citizens, and stay ahead of SLA deadlines.',
              href: '/auth/dept-login',
              cta: 'Department Sign In',
              icon: Building2,
            },
            {
              name: 'PowerWatch HQ',
              role: 'Higher Authority Admin',
              desc: 'Verify department ID certificates, monitor SLA-breached cases, and issue official warnings to non-responsive officers.',
              href: '/auth/admin-login',
              cta: 'Admin Access',
              icon: ShieldCheck,
            },
          ].map((portal) => {
            const Icon = portal.icon;
            return (
              <div
                key={portal.name}
                className="bg-[#14171C] border border-[#242933] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-[#0B0D10] border border-[#242933] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#F59E0B]" strokeWidth={1.75} />
                    </div>
                    <span className="text-xs font-medium text-[#8B949E]">
                      {portal.role}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-[#F3F4F6]">
                    {portal.name}
                  </h3>
                  <p className="text-sm text-[#8B949E] mt-2 leading-relaxed">
                    {portal.desc}
                  </p>
                </div>

                <Link
                  href={portal.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#F59E0B] hover:underline"
                >
                  {portal.cta}
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-[#242933]">
        <div className="mb-10">
          <h2 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">
            How Accountability Works
          </h2>
          <p className="text-sm text-[#8B949E] mt-1">
            Automated routing and escalation from report to resolution.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Submit with Photo',
              desc: 'Select your area and severity. Existing active reports in your area are surfaced to prevent duplicates.',
              icon: Camera,
            },
            {
              step: '02',
              title: 'Area Officer Routed',
              desc: 'Complaints route directly to the verified electricity board officer responsible for that area.',
              icon: Bell,
            },
            {
              step: '03',
              title: 'SLA Timer & Escalation',
              desc: 'If unresolved before the deadline, the case auto-escalates to PowerWatch HQ with officer details.',
              icon: Clock,
            },
            {
              step: '04',
              title: 'Rewards on Resolution',
              desc: 'Citizens earn points on submission, area confirmation, and resolution—redeemable on electricity bills.',
              icon: Award,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-[#14171C] border border-[#242933] rounded-xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon className="w-4 h-4 text-[#8B949E]" strokeWidth={1.75} />
                  <span className="font-mono text-xs text-[#8B949E] tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#F3F4F6]">{item.title}</h3>
                <p className="text-xs text-[#8B949E] mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SLA Table */}
      <section id="sla" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-[#242933]">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">
            Enforced SLA Deadlines
          </h2>
          <p className="text-sm text-[#8B949E] mt-1">
            Strict resolution windows before automatic escalation to PowerWatch HQ.
          </p>
        </div>

        <div className="bg-[#14171C] border border-[#242933] rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#242933] text-xs font-medium text-[#8B949E] uppercase">
                <th className="px-5 py-3.5">Location Type</th>
                <th className="px-5 py-3.5">Severity</th>
                <th className="px-5 py-3.5">Max Resolution Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242933] text-sm">
              <tr>
                <td className="px-5 py-3.5 text-[#F3F4F6]">City / Urban</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#DC2626]/15 text-[#DC2626]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                    Critical
                  </span>
                </td>
                <td className="px-5 py-3.5 font-mono tabular-nums text-[#F3F4F6]">6 hours</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-[#F3F4F6]">City / Urban</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#D97706]/15 text-[#F59E0B]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                    Moderate
                  </span>
                </td>
                <td className="px-5 py-3.5 font-mono tabular-nums text-[#F3F4F6]">12 hours</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-[#F3F4F6]">Village / Rural</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#DC2626]/15 text-[#DC2626]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                    Critical
                  </span>
                </td>
                <td className="px-5 py-3.5 font-mono tabular-nums text-[#F3F4F6]">12 hours</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-[#F3F4F6]">Village / Rural</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#D97706]/15 text-[#F59E0B]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                    Moderate
                  </span>
                </td>
                <td className="px-5 py-3.5 font-mono tabular-nums text-[#F3F4F6]">24 hours</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-[#F3F4F6]">Any Area</td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#059669]/15 text-[#059669]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                    Minor
                  </span>
                </td>
                <td className="px-5 py-3.5 font-mono tabular-nums text-[#F3F4F6]">48 hours</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#242933] py-8 text-center text-xs text-[#8B949E]">
        PowerWatch — Community Project #65 • Civic Power Outage Reporting &amp; SLA Tracking
      </footer>
    </div>
  );
}
