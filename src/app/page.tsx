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
  const [dateISO, setDateISO] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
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
    setHasSearched(true);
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
    setHasSearched(false);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Subtle background pattern */}
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-subtle-pattern" />

      <main className="relative z-10 flex flex-col min-h-screen">
        <div className="mx-auto max-w-7xl safe-px px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 flex-1 flex flex-col">
          {/* Clean Header */}
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 sm:mb-12 lg:mb-16 animate-fade-in-up">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="relative">
                <div className="flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-xl sm:rounded-2xl bg-primary shadow-subtle-lg transition-transform duration-300 hover:scale-105">
                  <Image src="/chair.svg" alt="Seat Finder" width={28} height={28} className="sm:w-10 sm:h-10 brightness-0 invert" />
                </div>
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight mb-2 text-foreground animate-fade-in-up delay-100">
                  SRM Exam Seat Finder
                </h1>
                <p className="text-sm sm:text-base lg:text-lg text-muted-foreground font-medium hidden sm:block animate-fade-in-up delay-200">
                  Find your exam venue, room & seat instantly
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!mounted) return;
                setTheme(resolvedTheme === "dark" ? "light" : "dark");
              }}
              className="card-clean px-5 py-2.5 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl border border-border hover:border-border transition-all duration-300 hover:scale-105 animate-fade-in-up delay-200"
              aria-label="Toggle theme"
            >
              <span className="flex items-center gap-2 text-sm sm:text-base font-medium">
                {mounted ? (
                  <>
                    {resolvedTheme === "dark" ? (
                      <>
                        <span className="text-lg">☀️</span>
                        <span className="hidden sm:inline">Light</span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg">🌙</span>
                        <span className="hidden sm:inline">Dark</span>
                      </>
                    )}
                  </>
                ) : (
                  "Theme"
                )}
              </span>
            </button>
          </header>

          {/* Main Content */}
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 flex-1">
            {/* Search Form - Left Side */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="card-clean rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-subtle-xl hover-lift animate-fade-in-scale delay-200">
                <div className="space-y-6 sm:space-y-8">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-foreground animate-fade-in-up">
                      Search Details
                    </h2>
                    <p className="text-sm sm:text-base text-muted-foreground animate-fade-in-up delay-100">
                      Enter your registration number and exam date to find your seat
                    </p>
                  </div>

                  <form onSubmit={onSearch} className="space-y-6">
                    <div className="space-y-2.5">
                      <label className="block text-sm sm:text-base font-semibold text-foreground">
                        Registration / Roll Number
                      </label>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-muted-foreground group-focus-within:text-primary transition-colors">
                          <IconUser className="h-5 w-5" />
                        </div>
                        <input
                          value={roll}
                          onChange={(e) => setRoll(e.target.value)}
                          placeholder="e.g. RA23XXXXXXXXXXX"
                          inputMode="text"
                          autoCapitalize="characters"
                          autoCorrect="off"
                          spellCheck={false}
                          className="input-clean w-full h-12 sm:h-14 rounded-lg sm:rounded-xl pl-12 sm:pl-14 pr-4 sm:pr-5 text-sm sm:text-base font-medium placeholder:text-muted-foreground/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-sm sm:text-base font-semibold text-foreground">
                        Exam Date
                      </label>
                      <DatePicker
                        valueISO={dateISO}
                        onChangeISO={setDateISO}
                        className="w-full h-12 sm:h-14"
                      />
                    </div>

                    {error && (
                      <div className="card-clean rounded-lg sm:rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 p-4 animate-fade-in-scale">
                        <div className="flex items-start gap-3">
                          <div className="rounded-lg bg-red-100 dark:bg-red-900/30 p-2 shrink-0">
                            <IconAlert className="h-5 w-5 text-red-600 dark:text-red-400" />
                          </div>
                          <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex-1">{error}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
                      <button
                        type="submit"
                        disabled={!canSearch || loading}
                        className="btn-clean flex-1 h-12 sm:h-14 rounded-lg sm:rounded-xl text-white font-semibold text-sm sm:text-base shadow-subtle-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none"
                      >
                        <span className="flex items-center justify-center gap-2.5">
                          {loading ? (
                            <>
                              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                              </svg>
                              <span>Searching...</span>
                            </>
                          ) : (
                            <>
                              <IconSearch className="h-5 w-5" />
                              <span>Find Seat</span>
                            </>
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={onReset}
                        className="card-clean h-12 sm:h-14 px-6 sm:px-8 rounded-lg sm:rounded-xl border border-border hover:border-border text-foreground font-semibold text-sm sm:text-base transition-all duration-300 hover:scale-105"
                      >
                        Reset
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Results Section - Right Side */}
            <div className="lg:col-span-7 xl:col-span-8">
              <section className="space-y-6">
                {loading && (
                  <div className="space-y-4 animate-fade-in-up">
                    <SkeletonCard />
                    <SkeletonCard />
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <div className="space-y-6 animate-fade-in-up">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
                        Results <span className="text-lg sm:text-xl font-normal text-muted-foreground">({results.length})</span>
                      </h2>
                    </div>
                    <div className="space-y-4 sm:space-y-6">
                      {results.map((r, i) => (
                        <div
                          key={i}
                          ref={(el) => {
                            cardRefs.current[i] = el;
                          }}
                          className="card-clean rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-subtle-xl hover-lift animate-fade-in-scale"
                          style={{ animationDelay: `${i * 100}ms` }}
                        >
                          <div className="space-y-6 sm:space-y-8">
                            {/* Header */}
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="inline-flex items-center gap-2.5 rounded-full bg-muted border border-border px-4 py-2 mb-4">
                                  <IconCalendar className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-xs font-semibold text-muted-foreground">
                                    {r.date} · {r.session}
                                  </span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-2 break-all">
                                  {r.registration_number}
                                </h3>
                                <p className="text-sm sm:text-base lg:text-lg text-muted-foreground font-medium">
                                  {r.department}
                                </p>
                              </div>
                            </div>

                            {/* Info Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                              <InfoCard
                                icon={<IconMapPin className="h-5 w-5 sm:h-6 sm:w-6" />}
                                label="Venue"
                                value={r.venue_name}
                              />
                              <InfoCard
                                icon={<IconDoor className="h-5 w-5 sm:h-6 sm:w-6" />}
                                label="Room"
                                value={r.room_number}
                              />
                              <InfoCard
                                icon={<IconChair className="h-5 w-5 sm:h-6 sm:w-6" />}
                                label="Seat"
                                value={r.seat_number}
                              />
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap gap-3 pt-6 border-t border-border no-export">
                              <button
                                onClick={() => shareViaNativeOrWhatsApp(r)}
                                className="btn-clean flex-1 sm:flex-initial px-6 py-3 rounded-lg font-semibold text-sm shadow-subtle-lg hover:scale-105 transition-transform"
                                type="button"
                                aria-label="Share"
                              >
                                <span className="flex items-center gap-2">
                                  <IconShare className="h-4 w-4" />
                                  <span>Share</span>
                                </span>
                              </button>
                              <button
                                onClick={() => exportPremiumToPng(r, `seat-${r.registration_number}-${r.date}`)}
                                className="card-clean px-6 py-3 rounded-lg border border-border hover:border-border font-semibold text-sm transition-all hover:scale-105"
                                type="button"
                                aria-label="Download PNG"
                              >
                                <span className="flex items-center gap-2">
                                  <IconImage className="h-4 w-4" />
                                  <span>PNG</span>
                                </span>
                              </button>
                              <button
                                onClick={() => exportPremiumToPdf(r, `seat-${r.registration_number}-${r.date}`)}
                                className="btn-clean px-6 py-3 rounded-lg font-semibold text-sm shadow-subtle-lg hover:scale-105 transition-transform"
                                type="button"
                                aria-label="Download PDF"
                              >
                                <span className="flex items-center gap-2">
                                  <IconPdf className="h-4 w-4" />
                                  <span>PDF</span>
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!loading && hasSearched && results.length === 0 && !error && (
                  <div className="card-clean rounded-2xl sm:rounded-3xl p-8 sm:p-12 lg:p-16 text-center shadow-subtle-xl animate-fade-in-scale">
                    <div className="mx-auto mb-6 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl sm:rounded-3xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30">
                      <IconAlertCircle className="h-10 w-10 sm:h-12 sm:w-12 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold mb-4 text-foreground">
                      No Seat Data Found
                    </h3>
                    <p className="text-sm sm:text-base lg:text-lg text-muted-foreground mb-8 max-w-lg mx-auto">
                      We couldn&apos;t find any seat allocation. Please verify your details and try again.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      <div className="card-clean px-5 py-3 rounded-lg border border-border">
                        <span className="text-sm font-semibold">Check registration number</span>
                      </div>
                      <div className="card-clean px-5 py-3 rounded-lg border border-border">
                        <span className="text-sm font-semibold">Verify exam date</span>
                      </div>
                    </div>
                  </div>
                )}

                {!loading && !hasSearched && results.length === 0 && (
                  <div className="card-clean rounded-2xl sm:rounded-3xl p-8 sm:p-12 lg:p-16 text-center shadow-subtle-xl animate-fade-in-scale">
                    <div className="mx-auto mb-6 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl sm:rounded-3xl bg-muted border border-border">
                      <IconSearch className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold mb-4 text-foreground">
                      Ready to Search
                    </h3>
                    <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-lg mx-auto">
                      Enter your registration number and exam date to find your seat allocation.
                    </p>
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Footer */}
          <footer className="mt-12 pt-8 pb-6 text-center animate-fade-in-up delay-400">
            <p className="text-xs sm:text-sm text-muted-foreground font-medium">
              Data fetched from the official SRM exam portal in real-time
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

// Components
function SkeletonCard() {
  return (
    <div className="card-clean rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-subtle-xl animate-pulse">
      <div className="space-y-6">
        <div className="h-8 w-32 bg-muted rounded-lg" />
        <div className="h-12 w-64 bg-muted rounded-xl" />
        <div className="h-6 w-48 bg-muted rounded-lg" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card-clean rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-border hover:border-border transition-all duration-300 hover:scale-105 group">
      <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-muted w-fit">
        <div className="text-muted-foreground">
          {icon}
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
        {value}
      </div>
    </div>
  );
}

// Icons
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
      <circle cx="9" cy="9" r="2" />
      <path d="M21 15l-4.5-4.5L7 21" />
    </svg>
  );
}

function IconPdf(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M10 13h1.5a2 0 010 4H10v-4z" />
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

function IconAlert(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function IconAlertCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  );
}
