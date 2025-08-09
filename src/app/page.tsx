"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { DatePicker } from "@/components/ui/date-picker";
import { exportPremiumToPdf, exportPremiumToPng, shareViaNativeOrWhatsApp } from "@/lib/exporters";

type Result = {
  registration_number: string;
  department: string;
  seat_number: string;
  room_number: string;
  venue_name: string;
  date: string;
  session: string;
};

export default function Home() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [roll, setRoll] = useState("");
  const [dateISO, setDateISO] = useState(""); // YYYY-MM-DD from calendar input
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const canSearch = useMemo(() => roll.trim().length >= 5 && /^\d{4}-\d{2}-\d{2}$/.test(dateISO), [roll, dateISO]);

  function isoToDDMMYYYY(iso: string): string {
    const parts = iso.split("-");
    if (parts.length !== 3) return "";
    const [y, m, d] = parts;
    return `${d}/${m}/${y}`;
  }

  async function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSearch) return;
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const ddmmyyyy = isoToDDMMYYYY(dateISO);
      const res = await fetch(`/api/search?roll=${encodeURIComponent(roll.trim())}&date=${encodeURIComponent(ddmmyyyy)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Search failed");
      setResults(json.results || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function onReset() {
    setRoll("");
    setDateISO("");
    setError(null);
    setResults([]);
    setLoading(false);
  }

  return (
    <div className="relative min-h-dvh overflow-hidden">
      {/* Decorative background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-radial-fade bg-dot-grid" />
      <div aria-hidden className="pointer-events-none absolute -top-32 -left-24 h-56 w-56 sm:h-72 sm:w-72 rounded-full bg-cyan-400/20 blur-3xl animate-float-slow" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-24 h-56 w-56 sm:h-72 sm:w-72 rounded-full bg-indigo-400/20 blur-3xl animate-float-slower" />

      <main className="relative">
        <div className="mx-auto max-w-7xl safe-px px-4 py-8 sm:py-12 lg:py-16">
          {/* Hero */}
          <header className="text-center mb-6 sm:mb-10">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 ring-1 ring-cyan-500/20">
              <Image src="/chair.svg" alt="Seat Finder" width={28} height={28} />
            </div>
            <h1 className="text-[7vw] leading-tight sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 bg-clip-text text-transparent">
              SRM Exam Seat Finder
            </h1>
            <p className="mt-2 sm:mt-3 text-sm sm:text-lg text-slate-600 dark:text-slate-300">
              Find your venue, room and seat in seconds. Enter your registration number and exam date.
            </p>
          </header>

          {/* Theme toggle and Search card */}
          <div className="flex justify-end mb-3">
            <button
              type="button"
              onClick={() => {
                if (!mounted) return;
                setTheme(resolvedTheme === "dark" ? "light" : "dark");
              }}
              className="inline-flex items-center justify-center h-9 px-3 rounded-md border border-slate-200/60 dark:border-white/10 text-sm bg-white/70 dark:bg-white/10 hover-lift"
            >
              Toggle {mounted ? (resolvedTheme === "dark" ? "Light" : "Dark") : "Theme"}
            </button>
          </div>
          {/* Search + Results split layout */}
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 items-start">
            {/* Left: Search card */}
            <div className="lg:col-span-6 xl:col-span-6">
              <form
                onSubmit={onSearch}
                className="backdrop-blur-xl bg-white/80 dark:bg-white/5 ring-1 ring-slate-200/60 dark:ring-white/10 shadow-xl rounded-2xl p-4 sm:p-6 grid gap-4 hover-lift"
              >
                <div className="grid gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Registration / Roll Number
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <IconUser className="h-5 w-5" />
                      </span>
                      <input
                        value={roll}
                        onChange={(e) => setRoll(e.target.value)}
                        placeholder="e.g. RA23XXXXXXXXXXX"
                        inputMode="text"
                        autoCapitalize="characters"
                        autoCorrect="off"
                        spellCheck={false}
                        className="w-full h-12 rounded-xl border border-slate-300/70 dark:border-white/10 bg-white/80 dark:bg-white/5 px-10 outline-none focus:ring-2 focus:ring-cyan-500/70 focus:border-cyan-400/50 transition placeholder:text-slate-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Date
                    </label>
                    <DatePicker
                      valueISO={dateISO}
                      onChangeISO={setDateISO}
                      className="rounded-xl"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                  <button
                    disabled={!canSearch || loading}
                    className="inline-flex items-center justify-center h-12 px-5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-semibold shadow-sm hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition hover-lift w-full sm:w-auto whitespace-nowrap"
                  >
                    {loading ? (
                      <>
                        <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                        </svg>
                        Searching…
                      </>
                    ) : (
                      <>
                        <IconSearch className="mr-2 h-4 w-4" />
                        Find Seat
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex items-center justify-center h-12 px-5 rounded-xl border border-slate-300/70 dark:border-white/10 bg-white/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 font-medium transition hover-lift w-full sm:w-auto whitespace-nowrap"
                  >
                    Reset
                  </button>
                  {error && <span className="text-sm text-rose-600 dark:text-rose-400">{error}</span>}
                </div>
              </form>
            </div>

            {/* Right: Results */}
            <div className="lg:col-span-6 xl:col-span-6">
              <section className="mt-6 sm:mt-8 lg:mt-0 lg:flex lg:flex-col lg:min-h-[55vh]">
                {loading && (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6 justify-items-stretch">
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                  </div>
                )}

                {results.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6 justify-items-stretch">
                    {results.map((r, i) => (
                      <div
                        key={i}
                        ref={(el) => {
                          cardRefs.current[i] = el;
                        }}
                        className="backdrop-blur-lg bg-white/80 dark:bg-white/5 ring-1 ring-slate-200/60 dark:ring-white/10 card-border rounded-2xl p-4 sm:p-5 lg:p-6 hover-lift"
                      >
                        <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1fr,auto] items-start">
                          <div>
                            <div className="mb-1">
                              <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                                <IconCalendar className="h-4 w-4" /> {r.date} · {r.session}
                              </span>
                            </div>
                            <div className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                              {r.registration_number}
                            </div>
                            <div className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm">{r.department}</div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center w-full sm:w-auto min-w-[280px]">
                            <InfoPill icon={<IconMapPin className="h-4 w-4" />} label="Venue" value={r.venue_name} color="cyan" />
                            <InfoPill icon={<IconDoor className="h-4 w-4" />} label="Room" value={r.room_number} color="emerald" />
                            <InfoPill icon={<IconChair className="h-4 w-4" />} label="Seat" value={r.seat_number} color="indigo" />
                          </div>
                        </div>
                        <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-2 no-export justify-start lg:justify-end">
                          <button
                            onClick={() => shareViaNativeOrWhatsApp(r)}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-3 py-2 transition w-full sm:w-auto justify-center hover-lift"
                            type="button"
                            aria-label="Share via WhatsApp or native share"
                          >
                            <IconShare className="h-4 w-4" /> Share
                          </button>
                          <button
                            onClick={() => exportPremiumToPng(r, `seat-${r.registration_number}-${r.date}`)}
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-3 py-2 transition dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 w-full sm:w-auto justify-center hover-lift"
                            type="button"
                            aria-label="Download PNG"
                          >
                            <IconImage className="h-4 w-4" /> PNG
                          </button>
                          <button
                            onClick={() => exportPremiumToPdf(r, `seat-${r.registration_number}-${r.date}`)}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-3 py-2 transition w-full sm:w-auto justify-center hover-lift"
                            type="button"
                            aria-label="Download PDF"
                          >
                            <IconPdf className="h-4 w-4" /> PDF
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Global empty state when there are no results on desktop: place above footer */}
          {results.length === 0 && !loading && (
            <div className="mt-8 text-center text-slate-600 dark:text-slate-400">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10">
                <IconSearch className="h-5 w-5" />
              </div>
              Start by entering your registration and picking a date.
            </div>
          )}

          <footer className="mt-8 safe-pb text-center text-xs sm:text-[0.8rem] text-slate-500">
            Data is fetched from the official SRM exam portal in real-time.
          </footer>
        </div>
      </main>
    </div>
  );
}

// Small UI helpers
function SkeletonCard() {
  return (
    <div className="rounded-2xl ring-1 ring-slate-200/60 dark:ring-white/10 bg-white/60 dark:bg-white/5 p-4 sm:p-5 animate-pulse">
      <div className="h-4 w-32 bg-slate-200/80 dark:bg-white/10 rounded mb-3" />
      <div className="h-6 w-48 bg-slate-200/80 dark:bg-white/10 rounded mb-2" />
      <div className="h-3 w-40 bg-slate-200/80 dark:bg-white/10 rounded mb-4" />
      <div className="grid grid-cols-3 gap-3">
        <div className="h-12 bg-slate-200/80 dark:bg-white/10 rounded" />
        <div className="h-12 bg-slate-200/80 dark:bg-white/10 rounded" />
        <div className="h-12 bg-slate-200/80 dark:bg-white/10 rounded" />
      </div>
    </div>
  );
}
function InfoPill(props: { icon: React.ReactNode; label: string; value: string; color: "cyan" | "emerald" | "indigo" }) {
  const bg = props.color === "cyan" ? "bg-cyan-50 dark:bg-cyan-400/10" : props.color === "emerald" ? "bg-emerald-50 dark:bg-emerald-400/10" : "bg-indigo-50 dark:bg-indigo-400/10";
  return (
    <div className={`px-3 py-2 rounded-lg ${bg}`}>
      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
        {props.icon}
        {props.label}
      </div>
      <div className="font-semibold text-slate-900 dark:text-white truncate text-sm sm:text-base">{props.value}</div>
    </div>
  );
}

function IconShare(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.59 13.51l6.83 3.98M15.41 6.51L8.59 10.49" />
    </svg>
  );
}

function IconImage(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2.5" />
      <path d="M21 15l-4.5-4.5L7 21" />
    </svg>
  );
}

function IconPdf(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M10 13h1.5a2 2 0 010 4H10v-4z" />
      <path d="M16 13h2" />
      <path d="M16 17h2" />
      <path d="M8 13H7v4" />
    </svg>
  );
}

function IconSearch(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconUser(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 21a8 8 0 10-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function IconCalendar(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function IconMapPin(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 1118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function IconDoor(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <circle cx="14" cy="12" r="1" />
    </svg>
  );
}

function IconChair(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 12h12" />
      <path d="M7 19h10" />
      <rect x="6" y="3" width="12" height="9" rx="2" />
      <path d="M6 15v4M18 15v4" />
    </svg>
  );
}
