import { useMemo, useState } from 'react'

function scrollToId(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function WaitlistForm() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [placeholder, setPlaceholder] = useState('your@email.com')

  async function onSubmit(e) {
    e.preventDefault()
    const normalized = email.trim().toLowerCase()

    if (!isValidEmail(normalized)) {
      window.alert('Please enter a valid email.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/waitlist/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized }),
      })
      const data = await res.json().catch(() => null)

      if (!res.ok || !data?.ok) {
        window.alert(data?.error || 'Something went wrong. Please try again.')
        return
      }

      setSuccess(true)
      setEmail('')
      setPlaceholder("Thanks! We'll be in touch.")
    } catch {
      window.alert('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <form
        onSubmit={onSubmit}
        className="mx-auto flex w-full max-w-[440px] gap-2.5"
      >
        <input
          className="min-w-0 flex-1 rounded-sm border border-border bg-white px-4 py-3.5 text-[14px] text-ink outline-none transition-colors placeholder:text-muted focus:border-accent"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          autoComplete="email"
          inputMode="email"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-sm bg-accent px-7 py-3.5 text-[14px] font-semibold text-white transition hover:-translate-y-[1px] hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? 'Sending…' : 'Notify Me'}
        </button>
      </form>

      {success ? (
        <div className="mx-auto mt-3 max-w-[440px] rounded-sm bg-green-bg px-5 py-3 text-[14px] font-medium text-green">
          ✓ You're on the list! We'll be in touch soon.
        </div>
      ) : null}
    </div>
  )
}

export default function App() {
  const marqueeItems = useMemo(
    () => [
      ['Real humans', '✦'],
      ['Tailored résumés', '✦'],
      ['Custom cover letters', '✦'],
      ['ATS-optimised', '✦'],
      ['Daily applications', '✦'],
      ['You just show up to interviews', '✦'],
    ],
    [],
  )

  const marquee = [...marqueeItems, ...marqueeItems]

  return (
    <div className="min-h-screen bg-cream text-ink">
      <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-cream/90 px-12 py-[18px] backdrop-blur">
        <button
          type="button"
          onClick={() => scrollToId('lp-top')}
          className="cursor-pointer font-display text-[22px] font-black tracking-tight"
        >
          Apply<span className="text-accent">Human</span>
        </button>

        <div className="hidden items-center gap-8 md:flex">
          <button
            type="button"
            onClick={() => scrollToId('how-it-works')}
            className="text-[13px] font-medium text-muted transition hover:text-ink"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollToId('pricing-sec')}
            className="text-[13px] font-medium text-muted transition hover:text-ink"
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => scrollToId('faq-sec')}
            className="text-[13px] font-medium text-muted transition hover:text-ink"
          >
            FAQ
          </button>
          <button
            type="button"
            onClick={() => scrollToId('waitlist-sec')}
            className="rounded-sm bg-ink px-5 py-2.5 text-[12px] font-semibold text-cream transition hover:bg-accent"
          >
            Join Waitlist
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section id="lp-top" className="relative overflow-hidden px-12">
        <div className="pointer-events-none absolute right-[-100px] top-1/2 hidden h-[600px] w-[600px] -translate-y-1/2 bg-[radial-gradient(circle,rgba(200,64,26,0.07)_0%,transparent_65%)] lg:block" />

        <div className="grid min-h-[92vh] grid-cols-1 items-center gap-14 py-0 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
              <span className="h-px w-6 bg-accent" />
              Human-powered job search
            </div>
            <h1 className="mb-6 font-display text-[clamp(42px,5vw,70px)] font-black leading-[1.06] tracking-[-2px]">
              A real person applies to jobs <span className="italic text-accent">for you</span>{' '}
              — until you get interviews.
            </h1>
            <p className="mb-10 max-w-[420px] text-[16px] font-light leading-[1.75] text-muted">
              No bots. No bulk spam. A skilled human reads every job description,
              tailors your résumé, writes a custom cover letter, and submits on
              your behalf — every single day.
            </p>

            <div className="mb-14 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollToId('waitlist-sec')}
                className="rounded-sm bg-accent px-[34px] py-[15px] text-[14px] font-semibold text-white transition hover:-translate-y-[1px] hover:bg-accent-hover"
              >
                Join the Waitlist — Free
              </button>
              <button
                type="button"
                onClick={() => scrollToId('how-it-works')}
                className="inline-flex items-center gap-1 border-b border-ink bg-transparent px-0 py-1 text-[13px] font-medium text-ink transition hover:gap-2.5"
              >
                See how it works →
              </button>
            </div>

            <div className="flex gap-9 border-t border-border pt-9">
              <div>
                <div className="font-display text-[34px] font-black leading-none">
                  87%
                </div>
                <div className="mt-1 text-[11px] uppercase tracking-[0.06em] text-muted">
                  Interview in 30 days
                </div>
              </div>
              <div>
                <div className="font-display text-[34px] font-black leading-none">
                  10×
                </div>
                <div className="mt-1 text-[11px] uppercase tracking-[0.06em] text-muted">
                  More shortlists
                </div>
              </div>
              <div>
                <div className="font-display text-[34px] font-black leading-none">
                  $59<span className="text-[22px]">.99</span>
                </div>
                <div className="mt-1 text-[11px] uppercase tracking-[0.06em] text-muted">
                  Per month flat
                </div>
              </div>
            </div>
          </div>

          {/* Floating cards */}
          <div className="relative mx-auto hidden h-[420px] w-[340px] lg:block">
            <div className="absolute left-0 top-0 w-[290px] rotate-[-3deg] animate-float1 rounded bg-warm p-6 shadow-floating ring-1 ring-border">
              <div className="mb-2 text-[10px] uppercase tracking-[0.1em] text-muted">
                Application sent
              </div>
              <div className="mb-1 font-display text-[17px] font-bold">
                Stripe
              </div>
              <div className="mb-3.5 text-[12px] text-muted">
                Senior Product Manager · Remote
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-chip-bg px-2.5 py-1 text-[11px] font-semibold text-green-chip">
                <span className="h-[5px] w-[5px] animate-pulseSoft rounded-full bg-current" />
                Applied today
              </span>
            </div>

            <div className="absolute left-4 top-[60px] w-[310px] rotate-[1.5deg] animate-float2 rounded bg-white p-6 shadow-floating ring-1 ring-border">
              <div className="mb-2 text-[10px] uppercase tracking-[0.1em] text-muted">
                Update
              </div>
              <div className="mb-1 font-display text-[17px] font-bold">
                Notion
              </div>
              <div className="mb-3.5 text-[12px] text-muted">
                Growth Marketing Lead · NYC
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-bg px-2.5 py-1 text-[11px] font-semibold text-orange-chip">
                <span className="h-[5px] w-[5px] animate-pulseSoft rounded-full bg-current" />
                Interview scheduled
              </span>
            </div>

            <div className="absolute left-8 top-[140px] w-[280px] animate-float3 rounded bg-ink p-6 shadow-floating ring-1 ring-border">
              <div className="mb-2 text-[10px] uppercase tracking-[0.1em] text-cream/45">
                You've been shortlisted
              </div>
              <div className="mb-1 font-display text-[17px] font-bold text-cream">
                Figma
              </div>
              <div className="mb-3.5 text-[12px] text-cream/55">
                Head of Partnerships
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">
                <span className="h-[5px] w-[5px] animate-pulseSoft rounded-full bg-current" />
                Shortlisted ✦
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden bg-ink py-3.5">
        <div className="flex whitespace-nowrap animate-marquee">
          {marquee.map(([label, star], idx) => (
            <span
              key={`${label}-${idx}`}
              className="inline-flex items-center gap-4 px-7 text-[12px] uppercase tracking-[0.08em] text-cream/55"
            >
              {label} <span className="text-accent2">{star}</span>
            </span>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-12 py-[100px]">
        <div className="mb-3.5 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
          The process <span className="h-px w-9 bg-accent" />
        </div>
        <h2 className="mb-14 max-w-[500px] font-display text-[clamp(32px,3.5vw,50px)] font-black leading-[1.1] tracking-[-1.5px]">
          Four steps to your next interview
        </h2>

        <div className="grid grid-cols-1 gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              n: '01',
              t: 'Share your résumé & goals',
              d: "Tell us your target roles, industries, salary range, and locations. Takes 10 minutes. We handle everything after.",
            },
            {
              n: '02',
              t: 'Your dedicated human goes to work',
              d: "A real person with recruiting experience finds relevant openings daily and reads each job description carefully.",
            },
            {
              n: '03',
              t: 'Every application is hand-crafted',
              d: "Your résumé is tailored to match each role's keywords. A custom cover letter is written. Submitted on company career pages directly — highest recruiter priority.",
            },
            {
              n: '04',
              t: 'Weekly report — and interview invites',
              d: "Every Friday we send a full log of every application. You reply to recruiters. We keep applying. Simple.",
            },
          ].map((s) => (
            <div
              key={s.n}
              className="group bg-cream px-8 py-10 transition hover:bg-warm"
            >
              <div className="mb-5 font-display text-[56px] font-black leading-none text-ink/10 transition group-hover:text-accent/20">
                {s.n}
              </div>
              <div className="mb-2 font-display text-[18px] font-bold leading-[1.2]">
                {s.t}
              </div>
              <div className="text-[13px] leading-[1.7] text-muted">{s.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* VS */}
      <section className="px-12 pb-20">
        <div className="grid grid-cols-1 gap-px overflow-hidden border border-border bg-border lg:grid-cols-2">
          <div className="bg-cream px-11 py-14">
            <div className="mb-7 text-[10px] uppercase tracking-[0.12em] text-muted">
              Other services & DIY
            </div>
            <ul className="flex list-none flex-col gap-4">
              {[
                'AI bots spam 500 identical applications',
                'Generic résumés get filtered by ATS instantly',
                'No cover letter, or a copy-paste template',
                'Applied on job boards — lowest recruiter priority',
                'You spend hours every week job hunting',
                'Months of effort with zero callbacks',
              ].map((item) => (
                <li key={item} className="flex gap-3 text-[14px] leading-[1.5]">
                  <span className="mt-0.5 text-[12px] font-bold text-red">
                    ✕
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-ink px-11 py-14 text-cream">
            <div className="mb-7 text-[10px] uppercase tracking-[0.12em] text-cream/40">
              ApplyHuman
            </div>
            <ul className="flex list-none flex-col gap-4">
              {[
                'A real human reads and responds to each JD',
                "Résumé rewritten to match each role's exact language",
                'Personalised cover letter for every single application',
                'Applied directly on company careers pages first',
                'You reclaim your time and focus on interview prep',
                'Shortlists within weeks, not months',
              ].map((item) => (
                <li key={item} className="flex gap-3 text-[14px] leading-[1.5]">
                  <span className="mt-0.5 text-[12px] font-bold text-accent2">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing-sec" className="px-12 pb-[100px] pt-5">
        <div className="mb-3.5 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
          Simple pricing <span className="h-px w-9 bg-accent" />
        </div>
        <h2 className="mb-14 max-w-[500px] font-display text-[clamp(32px,3.5vw,50px)] font-black leading-[1.1] tracking-[-1.5px]">
          One plan. Everything included.
        </h2>

        <div className="flex justify-center">
          <div className="relative w-full max-w-[480px] overflow-hidden rounded bg-ink px-12 py-14 text-cream">
            <div className="pointer-events-none absolute right-[-60px] top-[-60px] h-[200px] w-[200px] bg-[radial-gradient(circle,rgba(200,64,26,0.25),transparent_70%)]" />
            <div className="mb-4 inline-block rounded-sm bg-accent px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
              Only Plan — Everything Included
            </div>
            <div className="mb-1 font-display text-[28px] font-bold">
              ApplyHuman Pro
            </div>
            <div className="mb-1 font-display text-[72px] font-black leading-none tracking-[-3px]">
              <sup className="text-[28px] align-super tracking-normal">$</sup>
              59<span className="text-[32px] tracking-[-1px]">.99</span>
            </div>
            <div className="mb-9 text-[13px] text-cream/45">
              per month · cancel anytime
            </div>
            <ul className="mb-10 flex list-none flex-col gap-3">
              {[
                '25 tailored applications per week',
                'Résumé customised for every single role',
                'Custom cover letter per application',
                'ATS keyword optimisation on every submission',
                'Applied directly on company careers pages',
                'Weekly application report every Friday',
                'Dedicated job-search email address',
              ].map((f) => (
                <li key={f} className="flex gap-2.5 text-[14px] leading-[1.4] text-cream/80">
                  <span className="font-bold text-accent2">—</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => scrollToId('waitlist-sec')}
              className="block w-full rounded-sm bg-accent px-6 py-3.5 text-center text-[14px] font-semibold text-white transition hover:bg-accent-hover"
            >
              Join the Waitlist →
            </button>
          </div>
        </div>
      </section>

      {/* WAITLIST */}
      <section
        id="waitlist-sec"
        className="border-y border-border bg-warm px-12 py-[100px]"
      >
        <div className="mx-auto max-w-[560px] text-center">
          <div className="mb-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
            Early access
          </div>
          <h2 className="mb-4 font-display text-[clamp(32px,3.5vw,50px)] font-black leading-[1.1] tracking-[-1.5px]">
            Be first in line when we launch.
          </h2>
          <p className="mx-auto mb-9 text-[15px] leading-[1.65] text-muted">
            We're onboarding customers in batches to ensure quality. Drop your
            email and we'll notify you the moment your spot opens — plus a launch
            discount.
          </p>
          <WaitlistForm />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq-sec" className="bg-ink px-12 py-[100px] text-cream">
        <div className="mb-3.5 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent2">
          Questions <span className="h-px w-9 bg-accent2" />
        </div>
        <h2 className="mb-14 max-w-[500px] font-display text-[clamp(32px,3.5vw,50px)] font-black leading-[1.1] tracking-[-1.5px]">
          Everything you need to know
        </h2>

        <div className="grid grid-cols-1 gap-px overflow-hidden border border-white/10 bg-white/10 lg:grid-cols-2">
          {[
            {
              q: 'Is a real human actually doing this, not a bot?',
              a: 'Yes — always. Every application is submitted by a trained human who reads the full job description, rewrites your résumé sections to match it, and writes a unique cover letter. We never bulk-apply or use automation.',
            },
            {
              q: 'How do you apply on my behalf?',
              a: 'We create a dedicated job-search email address for you. All applications go through that inbox, which we share with you. You always have full visibility of every application sent.',
            },
            {
              q: 'What kinds of jobs do you apply to?',
              a: 'Any industry, any level. During onboarding you tell us your target roles, companies, locations, and salary range. We only apply to jobs that match your criteria.',
            },
            {
              q: "What if I don't get any interviews?",
              a: "If you're not seeing traction, we'll review your targeting and application materials and adjust the strategy.",
            },
            {
              q: 'Can I cancel anytime?',
              a: "Absolutely. No contracts, no lock-in. Cancel from your dashboard and you won't be charged again. Access continues until end of your billing period.",
            },
            {
              q: 'How is this different from a recruitment agency?',
              a: 'Agencies work for employers. We work exclusively for you — applying to any company you want, whether they\'re using an agency or not.',
            },
          ].map((item) => (
            <div
              key={item.q}
              className="bg-ink px-9 py-8 transition hover:bg-white/5"
            >
              <div className="mb-2.5 font-display text-[16px] font-bold leading-[1.3]">
                {item.q}
              </div>
              <div className="text-[13px] leading-[1.7] text-cream/50">
                {item.a}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden px-12 py-[120px] text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(200,64,26,0.06),transparent_70%)]" />
        <h2 className="mx-auto mb-5 max-w-[640px] font-display text-[clamp(36px,5vw,62px)] font-black leading-[1.08] tracking-[-2px]">
          Stop applying. Start <span className="italic text-accent">getting hired.</span>
        </h2>
        <p className="mx-auto mb-9 max-w-[420px] text-[16px] leading-[1.6] text-muted">
          Join the waitlist and be first to access ApplyHuman when we open.
        </p>
        <button
          type="button"
          onClick={() => scrollToId('waitlist-sec')}
          className="rounded-sm bg-accent px-11 py-4 text-[15px] font-semibold text-white transition hover:bg-accent-hover"
        >
          Join the Waitlist — Free →
        </button>
        <p className="mt-3.5 text-[11px] tracking-[0.04em] text-muted">
          No contracts · Cancel anytime
        </p>
      </section>

      <footer className="flex flex-col items-center justify-between gap-2 bg-ink px-12 py-9 text-[12px] text-cream/40 md:flex-row md:gap-0">
        <div className="font-display text-[18px] font-black text-cream">
          Apply<span className="text-accent">Human</span>
        </div>
        <span>© 2025 ApplyHuman. All rights reserved.</span>
        <span>hello@applyhuman.com</span>
      </footer>
    </div>
  )
}
