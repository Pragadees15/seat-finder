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
  const [hasSearched, setHasSearched] = useState(false); // Track if search has been performed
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
      {/* Premium background with subtle pattern */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-dot-grid" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent dark:from-primary/10" />

      <main className="relative z-10 flex flex-col min-h-screen">
        <div className="mx-auto max-w-7xl safe-px px-4 sm:px-6 lg:px-8 py-3 sm:py-6 lg:py-8 flex-1 flex flex-col justify-center lg:justify-start">
          {/* Premium Header - Compact on Mobile */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-8 mb-6 sm:mb-16 lg:mb-20">
            <header className="flex-1 w-full sm:w-auto">
              <div className="flex items-center gap-3 sm:gap-5 mb-2 sm:mb-3">
                <div className="relative shrink-0">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-2xl sm:rounded-3xl opacity-50" />
                  <div className="relative flex h-10 w-10 sm:h-16 sm:w-16 items-center justify-center rounded-2xl sm:rounded-3xl bg-primary shadow-apple-lg glow-primary">
                    <Image src="/chair.svg" alt="Seat Finder" width={20} height={20} className="sm:w-8 sm:h-8 brightness-0 invert" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-xl sm:text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-[-0.02em] text-foreground mb-1 sm:mb-2 leading-[1.1]">
                    SRM Exam Seat Finder
                  </h1>
                  <p className="text-xs sm:text-lg text-muted-foreground font-normal hidden sm:block tracking-tight">
                    Find your venue, room and seat in seconds
                  </p>
                </div>
              </div>
            </header>
            <button
              type="button"
              onClick={() => {
                if (!mounted) return;
                setTheme(resolvedTheme === "dark" ? "light" : "dark");
              }}
              className="group relative inline-flex items-center justify-center h-9 sm:h-12 px-4 sm:px-6 rounded-xl sm:rounded-2xl border border-border/80 text-xs sm:text-sm font-medium bg-card/80 backdrop-blur-xl hover:bg-card hover:border-border transition-all duration-300 shrink-0 shadow-apple hover:shadow-apple-lg hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto"
            >
              <span className="flex items-center gap-2.5">
                {mounted ? (
                  <>
                    {resolvedTheme === "dark" ? (
                      <>
                        <span className="text-xl">☀️</span>
                        <span className="hidden sm:inline">Light</span>
                      </>
                    ) : (
                      <>
                        <span className="text-xl">🌙</span>
                        <span className="hidden sm:inline">Dark</span>
                      </>
                    )}
                  </>
                ) : (
                  "Theme"
                )}
              </span>
            </button>
          </div>

          {/* Main Content Grid - Compact on Mobile */}
          <div className={`grid gap-3 sm:gap-5 lg:gap-6 lg:grid-cols-12 ${results.length === 0 && !loading ? 'lg:max-w-5xl lg:mx-auto' : ''} items-start`}>
            {/* Premium Search Form - Compact on Mobile */}
            <div className="lg:col-span-5 xl:col-span-4 order-2 lg:order-1">
              <form
                onSubmit={onSearch}
                className="group relative glass gradient-overlay rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 shadow-apple-xl hover:shadow-apple-xl hover-lift"
              >
                <div className="relative space-y-5 sm:space-y-8 z-10">
                  <div>
                    <h2 className="text-xl sm:text-3xl font-semibold tracking-tight text-foreground mb-2 sm:mb-3">Search Details</h2>
                    <p className="text-sm sm:text-base text-muted-foreground hidden sm:block leading-relaxed">Enter your information to find your exam seat</p>
                  </div>
                  
                  <div className="space-y-4 sm:space-y-6">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-foreground mb-2 sm:mb-3 tracking-tight">
                        Registration / Roll Number
                      </label>
                      <div className="relative group/input">
                        <span className="pointer-events-none absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 z-10 text-muted-foreground group-hover/input:text-primary transition-colors duration-300">
                          <IconUser className="h-4 w-4 sm:h-5 sm:w-5" />
                        </span>
                        <input
                          value={roll}
                          onChange={(e) => setRoll(e.target.value)}
                          placeholder="e.g. RA23XXXXXXXXXXX"
                          inputMode="text"
                          autoCapitalize="characters"
                          autoCorrect="off"
                          spellCheck={false}
                          className="w-full h-11 sm:h-14 rounded-xl sm:rounded-2xl border border-border/80 bg-input/80 backdrop-blur-sm pl-10 sm:pl-12 pr-4 sm:pr-5 outline-none focus:border-primary focus:ring-2 sm:focus:ring-4 focus:ring-primary/10 transition-all duration-300 text-sm sm:text-base placeholder:text-muted-foreground/60 hover:border-border hover:bg-input shadow-apple"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-foreground mb-2 sm:mb-3 tracking-tight">
                        Exam Date
                      </label>
                      <DatePicker
                        valueISO={dateISO}
                        onChangeISO={setDateISO}
                        className="rounded-xl sm:rounded-2xl w-full"
                      />
                    </div>
                  </div>

                  {/* Premium Error Message - Compact on Mobile */}
                  {error && (
                    <div className="rounded-xl sm:rounded-2xl bg-destructive/10 border border-destructive/30 backdrop-blur-sm p-3 sm:p-5 shadow-apple">
                      <div className="flex items-start gap-3 sm:gap-4">
                        <div className="rounded-lg sm:rounded-xl bg-destructive/20 p-1.5 sm:p-2 shadow-apple shrink-0">
                          <IconAlert className="h-4 w-4 sm:h-5 sm:w-5 text-destructive" />
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-destructive flex-1 leading-relaxed">{error}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2 sm:pt-4">
                    <button
                      type="submit"
                      disabled={!canSearch || loading}
                      className="group/btn relative inline-flex items-center justify-center h-11 sm:h-14 px-6 sm:px-8 rounded-xl sm:rounded-2xl bg-primary text-primary-foreground font-semibold text-sm sm:text-base shadow-apple-lg hover:shadow-apple-xl glow-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full sm:flex-1 overflow-hidden"
                    >
                      <span className="relative z-10 flex items-center gap-2 sm:gap-2.5">
                        {loading ? (
                          <>
                            <svg className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                            </svg>
                            <span>Searching…</span>
                          </>
                        ) : (
                          <>
                            <IconSearch className="h-4 w-4 sm:h-5 sm:w-5" />
                            <span>Find Seat</span>
                          </>
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={onReset}
                      className="inline-flex items-center justify-center h-11 sm:h-14 px-6 sm:px-8 rounded-xl sm:rounded-2xl border border-border/80 bg-card/80 backdrop-blur-sm hover:bg-card hover:border-border text-foreground font-semibold text-sm sm:text-base transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] w-full sm:w-auto shadow-apple hover:shadow-apple-lg"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Results Section - Full width on mobile, half on desktop */}
            <div className="lg:col-span-7 xl:col-span-8 order-1 lg:order-2">
              <section>
                {/* Loading State */}
                {loading && (
                  <div className="grid grid-cols-1 gap-3 sm:gap-4">
                    <SkeletonCard />
                    <SkeletonCard />
                  </div>
                )}

                {/* Premium Results Found - Compact on Mobile */}
                {!loading && results.length > 0 && (
                  <div className="space-y-4 sm:space-y-7 lg:space-y-8">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <h2 className="text-xl sm:text-3xl font-semibold tracking-tight text-foreground">
                        Results <span className="text-base sm:text-lg font-normal text-muted-foreground">({results.length})</span>
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:gap-7 lg:gap-8">
                      {results.map((r, i) => (
                        <div
                          key={i}
                          ref={(el) => {
                            cardRefs.current[i] = el;
                          }}
                          className="group relative glass gradient-overlay rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 shadow-apple-xl hover:shadow-apple-xl hover-lift"
                        >
                          <div className="relative space-y-5 sm:space-y-8 z-10">
                            {/* Premium Header Section - Compact on Mobile */}
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
                              <div className="flex-1 min-w-0">
                                <div className="mb-3 sm:mb-5">
                                  <span className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-accent/80 backdrop-blur-sm border border-border/80 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-foreground shadow-apple">
                                    <IconCalendar className="h-3 w-3 sm:h-4 sm:w-4" />
                                    {r.date} · {r.session}
                                  </span>
                                </div>
                                <div className="text-xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.02em] text-foreground mb-2 sm:mb-3 break-all leading-tight">
                                  {r.registration_number}
                                </div>
                                <div className="text-sm sm:text-lg text-muted-foreground font-normal">{r.department}</div>
                              </div>
                            </div>

                            {/* Premium Info Pills - Compact on Mobile */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
                              <InfoPill icon={<IconMapPin className="h-4 w-4 sm:h-5 sm:w-5" />} label="Venue" value={r.venue_name} color="primary" />
                              <InfoPill icon={<IconDoor className="h-4 w-4 sm:h-5 sm:w-5" />} label="Room" value={r.room_number} color="primary" />
                              <InfoPill icon={<IconChair className="h-4 w-4 sm:h-5 sm:w-5" />} label="Seat" value={r.seat_number} color="primary" />
                            </div>

                            {/* Premium Action Buttons - Compact on Mobile */}
                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 no-export pt-5 sm:pt-8 border-t border-border/80">
                              <button
                                onClick={() => shareViaNativeOrWhatsApp(r)}
                                className="inline-flex items-center gap-2 sm:gap-2.5 rounded-xl sm:rounded-2xl bg-primary text-primary-foreground text-xs sm:text-sm font-semibold px-4 sm:px-6 py-2 sm:py-3 transition-all duration-300 hover:scale-105 active:scale-95 flex-1 sm:flex-initial justify-center shadow-apple-lg hover:shadow-apple-xl glow-primary"
                                type="button"
                                aria-label="Share via WhatsApp or native share"
                              >
                                <IconShare className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                <span>Share</span>
                              </button>
                              <button
                                onClick={() => exportPremiumToPng(r, `seat-${r.registration_number}-${r.date}`)}
                                className="inline-flex items-center gap-2 sm:gap-2.5 rounded-xl sm:rounded-2xl border border-border/80 bg-card/80 backdrop-blur-sm hover:bg-card hover:border-border text-foreground text-xs sm:text-sm font-semibold px-4 sm:px-6 py-2 sm:py-3 transition-all duration-300 hover:scale-105 active:scale-95 flex-1 sm:flex-initial justify-center shadow-apple hover:shadow-apple-lg"
                                type="button"
                                aria-label="Download PNG"
                              >
                                <IconImage className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                <span>PNG</span>
                              </button>
                              <button
                                onClick={() => exportPremiumToPdf(r, `seat-${r.registration_number}-${r.date}`)}
                                className="inline-flex items-center gap-2 sm:gap-2.5 rounded-xl sm:rounded-2xl bg-primary text-primary-foreground text-xs sm:text-sm font-semibold px-4 sm:px-6 py-2 sm:py-3 transition-all duration-300 hover:scale-105 active:scale-95 flex-1 sm:flex-initial justify-center shadow-apple-lg hover:shadow-apple-xl glow-primary"
                                type="button"
                                aria-label="Download PDF"
                              >
                                <IconPdf className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                <span>PDF</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Premium No Results Found - Compact on Mobile */}
                {!loading && hasSearched && results.length === 0 && !error && (
                  <div className="relative glass gradient-overlay rounded-2xl sm:rounded-3xl p-6 sm:p-12 lg:p-16 text-center shadow-apple-xl">
                    <div className="relative z-10">
                      <div className="mx-auto mb-5 sm:mb-8 flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center rounded-2xl sm:rounded-3xl bg-destructive/10 border border-destructive/30 shadow-apple-lg backdrop-blur-sm">
                        <IconAlertCircle className="h-8 w-8 sm:h-12 sm:w-12 text-destructive" />
                      </div>
                      <h3 className="text-xl sm:text-4xl font-semibold tracking-tight text-foreground mb-3 sm:mb-4">
                        No Seat Data Found
                      </h3>
                      <p className="text-sm sm:text-lg text-muted-foreground mb-5 sm:mb-8 max-w-lg mx-auto leading-relaxed">
                        We couldn&apos;t find any seat allocation for the provided registration number and date. Please verify your details and try again.
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                        <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-accent/80 backdrop-blur-sm border border-border/80 shadow-apple w-full sm:w-auto">
                          <IconInfo className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                          <span className="text-center sm:text-left font-medium">Check your registration number</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-accent/80 backdrop-blur-sm border border-border/80 shadow-apple w-full sm:w-auto">
                          <IconInfo className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                          <span className="text-center sm:text-left font-medium">Verify the exam date</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Premium Initial Empty State - Compact on Mobile */}
                {!loading && !hasSearched && results.length === 0 && (
                  <div className="relative glass gradient-overlay rounded-2xl sm:rounded-3xl p-6 sm:p-12 lg:p-16 text-center shadow-apple-xl">
                    <div className="relative z-10">
                      <div className="mx-auto mb-5 sm:mb-8 flex h-16 w-16 sm:h-24 sm:w-24 items-center justify-center rounded-2xl sm:rounded-3xl bg-primary/10 border border-primary/30 shadow-apple-lg backdrop-blur-sm glow-primary/50">
                        <IconSearch className="h-8 w-8 sm:h-12 sm:w-12 text-primary" />
                      </div>
                      <h3 className="text-xl sm:text-4xl font-semibold tracking-tight text-foreground mb-3 sm:mb-4">
                        Ready to Search
                      </h3>
                      <p className="text-sm sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
                        Enter your registration number and exam date in the form to find your seat allocation.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Premium Footer - Compact on Mobile */}
          <footer className="mt-auto pt-6 sm:pt-16 pb-5 sm:pb-10 text-center">
            <p className="text-xs sm:text-base text-muted-foreground font-normal tracking-tight">
              Data is fetched from the official SRM exam portal in real-time.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

// Premium UI helpers - Compact on Mobile
function SkeletonCard() {
  return (
    <div className="glass gradient-overlay rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 animate-pulse shadow-apple-xl">
      <div className="relative z-10 mb-5 sm:mb-8">
        <div className="h-6 w-24 sm:h-8 sm:w-32 bg-muted/60 rounded-full mb-3 sm:mb-5" />
        <div className="h-10 w-48 sm:h-14 sm:w-80 bg-muted/60 rounded-xl sm:rounded-2xl mb-2 sm:mb-3" />
        <div className="h-4 w-36 sm:h-5 sm:w-56 bg-muted/60 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 mb-5 sm:mb-8">
        <div className="h-24 sm:h-32 bg-muted/60 rounded-xl sm:rounded-2xl" />
        <div className="h-24 sm:h-32 bg-muted/60 rounded-xl sm:rounded-2xl" />
        <div className="h-24 sm:h-32 bg-muted/60 rounded-xl sm:rounded-2xl" />
      </div>
      <div className="pt-5 sm:pt-8 border-t border-border/80">
        <div className="flex gap-2.5 sm:gap-4">
          <div className="h-10 sm:h-14 flex-1 bg-muted/60 rounded-xl sm:rounded-2xl" />
          <div className="h-10 sm:h-14 flex-1 bg-muted/60 rounded-xl sm:rounded-2xl" />
          <div className="h-10 sm:h-14 flex-1 bg-muted/60 rounded-xl sm:rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function InfoPill(props: { icon: React.ReactNode; label: string; value: string; color: "primary" }) {
  return (
    <div className="group relative px-4 py-4 sm:px-6 sm:py-6 rounded-xl sm:rounded-2xl border border-border/80 bg-accent/60 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-apple-lg hover:border-border">
      <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
        <div className="text-primary">
          {props.icon}
        </div>
        <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {props.label}
        </span>
      </div>
      <div className="font-semibold text-base sm:text-xl text-foreground break-words leading-tight">
        {props.value}
      </div>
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

function IconInfo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="16" y2="12" />
      <line x1="12" x2="12.01" y1="8" y2="8" />
    </svg>
  );
}
