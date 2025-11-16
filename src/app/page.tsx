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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-cyan-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Modern animated background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.1),transparent_50%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.05),transparent_50%)]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM5Y2EzYWYiIGZpbGwtb3BhY2l0eT0iMC4wNCI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMS41Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40 dark:opacity-20" />
      </div>
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-br from-cyan-400/30 via-blue-400/20 to-transparent blur-3xl animate-float-slow" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-gradient-to-tl from-indigo-400/30 via-purple-400/20 to-transparent blur-3xl animate-float-slower" />
      <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-gradient-to-r from-fuchsia-400/10 via-pink-400/10 to-transparent blur-3xl animate-float-slow" />

      <main className="relative z-10 flex flex-col min-h-screen">
        <div className="mx-auto max-w-7xl safe-px px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 flex-1 flex flex-col justify-center lg:justify-start">
          {/* Modern Header - Compact on mobile */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 lg:mb-8">
            <header className="flex-1 w-full sm:w-auto">
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3 group">
                <div className="relative shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-xl sm:rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity" />
                  <div className="relative flex h-10 w-10 sm:h-12 sm:w-12 lg:h-14 lg:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/25">
                    <Image src="/chair.svg" alt="Seat Finder" width={20} height={20} className="sm:w-6 sm:h-6 lg:w-7 lg:h-7 brightness-0 invert" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-black tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-0.5 sm:mb-1 leading-tight">
                    SRM Exam Seat Finder
                  </h1>
                  <p className="text-xs sm:text-sm lg:text-base text-slate-600 dark:text-slate-400 font-medium hidden sm:block">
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
              className="group relative inline-flex items-center justify-center h-9 sm:h-10 lg:h-11 px-3 sm:px-4 lg:px-5 rounded-lg sm:rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs sm:text-sm font-medium bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200 hover:scale-105 hover:shadow-lg shrink-0 shadow-sm w-full sm:w-auto"
            >
              <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
                {mounted ? (
                  <>
                    {resolvedTheme === "dark" ? (
                      <>
                        <span className="text-base sm:text-lg">☀️</span>
                        <span className="hidden sm:inline">Light</span>
                      </>
                    ) : (
                      <>
                        <span className="text-base sm:text-lg">🌙</span>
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

          {/* Main Content Grid - Modern Layout - Centered on desktop when no results */}
          <div className={`grid gap-4 sm:gap-5 lg:gap-6 lg:grid-cols-12 ${results.length === 0 && !loading ? 'lg:max-w-5xl lg:mx-auto' : ''} items-start`}>
            {/* Modern Search Form */}
            <div className="lg:col-span-5 xl:col-span-4 order-2 lg:order-1">
              <form
                onSubmit={onSearch}
                className="group relative backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/50 dark:border-slate-700/50 rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 xl:p-7 shadow-xl shadow-slate-900/5 dark:shadow-black/20 hover:shadow-2xl hover:shadow-slate-900/10 dark:hover:shadow-black/30 transition-all duration-300"
              >
                <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-cyan-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative space-y-4 sm:space-y-5">
                  <div>
                    <h2 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 dark:text-white mb-1 sm:mb-1.5">Search Details</h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 hidden sm:block">Enter your information to find your exam seat</p>
                  </div>
                  
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Registration / Roll Number
                      </label>
                      <div className="relative group/input">
                        <div className="absolute inset-0 rounded-lg sm:rounded-xl bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 opacity-0 group-hover/input:opacity-100 blur-xl transition-opacity" />
                        <div className="relative">
                          <span className="pointer-events-none absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-10 text-slate-500 dark:text-slate-400 group-hover/input:text-cyan-500 dark:group-hover/input:text-cyan-400 transition-colors">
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
                            className="w-full h-11 sm:h-12 rounded-lg sm:rounded-xl border-2 border-slate-200/60 dark:border-slate-700/60 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm pl-10 sm:pl-11 pr-3 sm:pr-4 outline-none focus:border-cyan-500/50 dark:focus:border-cyan-400/50 focus:ring-4 focus:ring-cyan-500/10 dark:focus:ring-cyan-400/10 transition-all text-sm sm:text-base placeholder:text-slate-400 dark:placeholder:text-slate-500 relative z-0"
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Exam Date
                      </label>
                      <DatePicker
                        valueISO={dateISO}
                        onChangeISO={setDateISO}
                        className="rounded-lg sm:rounded-xl w-full"
                      />
                    </div>
                  </div>

                  {/* Modern Error Message */}
                  {error && (
                    <div className="rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/30 border-2 border-rose-200/60 dark:border-rose-800/60 p-4 backdrop-blur-sm">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-rose-500/10 p-1.5">
                          <IconAlert className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                        </div>
                        <p className="text-sm font-medium text-rose-700 dark:text-rose-300 flex-1">{error}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={!canSearch || loading}
                      className="group/btn relative inline-flex items-center justify-center h-11 sm:h-12 px-5 sm:px-6 rounded-lg sm:rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white font-semibold text-sm sm:text-base shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] w-full sm:flex-1 overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-indigo-400 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                      <span className="relative z-10 flex items-center gap-2">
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
                      className="inline-flex items-center justify-center h-11 sm:h-12 px-5 sm:px-6 rounded-lg sm:rounded-xl border-2 border-slate-200/60 dark:border-slate-700/60 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm text-slate-700 dark:text-slate-300 font-semibold text-sm sm:text-base transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] hover:border-slate-300 dark:hover:border-slate-600 hover:bg-white dark:hover:bg-slate-800 w-full sm:w-auto shadow-sm"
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

                {/* Modern Results Found */}
                {!loading && results.length > 0 && (
                  <div className="space-y-3 sm:space-y-4 lg:space-y-5">
                    <div className="flex items-center justify-between mb-1">
                      <h2 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 dark:text-white">
                        Results <span className="text-sm font-normal text-slate-500 dark:text-slate-400">({results.length})</span>
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:gap-5">
                      {results.map((r, i) => (
                        <div
                          key={i}
                          ref={(el) => {
                            cardRefs.current[i] = el;
                          }}
                          className="group relative backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 xl:p-7 shadow-lg shadow-slate-900/5 dark:shadow-black/20 hover:shadow-2xl hover:shadow-slate-900/10 dark:hover:shadow-black/30 transition-all duration-300 hover:-translate-y-1"
                        >
                          <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-cyan-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          <div className="relative space-y-4 sm:space-y-5">
                            {/* Header Section */}
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="mb-3">
                                  <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-50 to-indigo-50 dark:from-cyan-950/30 dark:to-indigo-950/30 border border-cyan-200/50 dark:border-cyan-800/50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-cyan-700 dark:text-cyan-300">
                                    <IconCalendar className="h-3.5 w-3.5" />
                                    {r.date} · {r.session}
                                  </span>
                                </div>
                                <div className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white bg-clip-text text-transparent mb-2 break-all">
                                  {r.registration_number}
                                </div>
                                <div className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium">{r.department}</div>
                              </div>
                            </div>

                            {/* Modern Info Pills */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 lg:gap-4">
                              <InfoPill icon={<IconMapPin className="h-4 w-4 sm:h-5 sm:w-5" />} label="Venue" value={r.venue_name} color="cyan" />
                              <InfoPill icon={<IconDoor className="h-4 w-4 sm:h-5 sm:w-5" />} label="Room" value={r.room_number} color="emerald" />
                              <InfoPill icon={<IconChair className="h-4 w-4 sm:h-5 sm:w-5" />} label="Seat" value={r.seat_number} color="indigo" />
                            </div>

                            {/* Modern Action Buttons */}
                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 no-export pt-4 border-t border-slate-200/60 dark:border-slate-700/60">
                              <button
                                onClick={() => shareViaNativeOrWhatsApp(r)}
                                className="group/action relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white text-sm font-semibold px-4 py-2.5 transition-all duration-200 hover:scale-105 active:scale-95 flex-1 sm:flex-initial justify-center shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40 overflow-hidden"
                                type="button"
                                aria-label="Share via WhatsApp or native share"
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-400 opacity-0 group-hover/action:opacity-100 transition-opacity" />
                                <IconShare className="h-4 w-4 relative z-10" />
                                <span className="relative z-10">Share</span>
                              </button>
                              <button
                                onClick={() => exportPremiumToPng(r, `seat-${r.registration_number}-${r.date}`)}
                                className="group/action relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 dark:from-slate-700 dark:to-slate-800 hover:from-slate-700 hover:to-slate-800 dark:hover:from-slate-600 dark:hover:to-slate-700 text-white text-sm font-semibold px-4 py-2.5 transition-all duration-200 hover:scale-105 active:scale-95 flex-1 sm:flex-initial justify-center shadow-lg shadow-slate-900/25 hover:shadow-xl"
                                type="button"
                                aria-label="Download PNG"
                              >
                                <IconImage className="h-4 w-4" />
                                <span>PNG</span>
                              </button>
                              <button
                                onClick={() => exportPremiumToPdf(r, `seat-${r.registration_number}-${r.date}`)}
                                className="group/action relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold px-4 py-2.5 transition-all duration-200 hover:scale-105 active:scale-95 flex-1 sm:flex-initial justify-center shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/40 overflow-hidden"
                                type="button"
                                aria-label="Download PDF"
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-400 opacity-0 group-hover/action:opacity-100 transition-opacity" />
                                <IconPdf className="h-4 w-4 relative z-10" />
                                <span className="relative z-10">PDF</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Modern No Results Found */}
                {!loading && hasSearched && results.length === 0 && !error && (
                  <div className="relative backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 xl:p-12 text-center shadow-xl shadow-slate-900/5 dark:shadow-black/20">
                    <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-rose-500/5 via-transparent to-pink-500/5" />
                    <div className="relative">
                      <div className="mx-auto mb-4 sm:mb-5 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-950/50 dark:to-pink-950/50 border-2 border-rose-200/60 dark:border-rose-800/60 shadow-lg shadow-rose-500/10">
                        <IconAlertCircle className="h-8 w-8 sm:h-10 sm:w-10 text-rose-600 dark:text-rose-400" />
                      </div>
                      <h3 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-3">
                        No Seat Data Found
                      </h3>
                      <p className="text-xs sm:text-sm lg:text-base text-slate-600 dark:text-slate-400 mb-4 sm:mb-6 max-w-md mx-auto leading-relaxed px-2">
                        We couldn&apos;t find any seat allocation for the provided registration number and date. Please verify your details and try again.
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 lg:gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 w-full sm:w-auto">
                          <IconInfo className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                          <span className="text-center sm:text-left">Check your registration number</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 w-full sm:w-auto">
                          <IconInfo className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                          <span className="text-center sm:text-left">Verify the exam date</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Modern Initial Empty State */}
                {!loading && !hasSearched && results.length === 0 && (
                  <div className="relative backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 xl:p-12 text-center shadow-xl shadow-slate-900/5 dark:shadow-black/20">
                    <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-cyan-500/5 via-transparent to-indigo-500/5" />
                    <div className="relative">
                      <div className="mx-auto mb-4 sm:mb-5 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-cyan-100 to-indigo-100 dark:from-cyan-950/50 dark:to-indigo-950/50 border-2 border-cyan-200/60 dark:border-cyan-800/60 shadow-lg shadow-cyan-500/10">
                        <IconSearch className="h-8 w-8 sm:h-10 sm:w-10 text-cyan-600 dark:text-cyan-400" />
                      </div>
                      <h3 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white mb-2 sm:mb-3">
                        Ready to Search
                      </h3>
                      <p className="text-xs sm:text-sm lg:text-base text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed px-2">
                        Enter your registration number and exam date in the form to find your seat allocation.
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Modern Footer */}
          <footer className="mt-auto pt-6 sm:pt-8 pb-4 sm:pb-5 text-center">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
              Data is fetched from the official SRM exam portal in real-time.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

// Modern UI helpers
function SkeletonCard() {
  return (
    <div className="backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700/60 rounded-3xl p-5 sm:p-6 lg:p-7 animate-pulse shadow-lg shadow-slate-900/5 dark:shadow-black/20">
      <div className="mb-5">
        <div className="h-7 w-28 bg-slate-200/60 dark:bg-slate-700/60 rounded-full mb-4" />
        <div className="h-9 w-56 sm:h-10 sm:w-72 bg-slate-200/60 dark:bg-slate-700/60 rounded-lg mb-2" />
        <div className="h-4 w-40 sm:w-48 bg-slate-200/60 dark:bg-slate-700/60 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-5">
        <div className="h-24 sm:h-28 bg-slate-200/60 dark:bg-slate-700/60 rounded-2xl" />
        <div className="h-24 sm:h-28 bg-slate-200/60 dark:bg-slate-700/60 rounded-2xl" />
        <div className="h-24 sm:h-28 bg-slate-200/60 dark:bg-slate-700/60 rounded-2xl" />
      </div>
      <div className="pt-4 border-t border-slate-200/60 dark:border-slate-700/60">
        <div className="flex gap-2.5">
          <div className="h-10 flex-1 bg-slate-200/60 dark:bg-slate-700/60 rounded-xl" />
          <div className="h-10 flex-1 bg-slate-200/60 dark:bg-slate-700/60 rounded-xl" />
          <div className="h-10 flex-1 bg-slate-200/60 dark:bg-slate-700/60 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function InfoPill(props: { icon: React.ReactNode; label: string; value: string; color: "cyan" | "emerald" | "indigo" }) {
  const colorClasses = {
    cyan: {
      bg: "bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/30 dark:to-blue-950/30",
      border: "border-cyan-200/60 dark:border-cyan-800/60",
      icon: "text-cyan-600 dark:text-cyan-400",
      label: "text-cyan-700 dark:text-cyan-300",
      value: "text-cyan-900 dark:text-cyan-100"
    },
    emerald: {
      bg: "bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30",
      border: "border-emerald-200/60 dark:border-emerald-800/60",
      icon: "text-emerald-600 dark:text-emerald-400",
      label: "text-emerald-700 dark:text-emerald-300",
      value: "text-emerald-900 dark:text-emerald-100"
    },
    indigo: {
      bg: "bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30",
      border: "border-indigo-200/60 dark:border-indigo-800/60",
      icon: "text-indigo-600 dark:text-indigo-400",
      label: "text-indigo-700 dark:text-indigo-300",
      value: "text-indigo-900 dark:text-indigo-100"
    }
  };
  
  const colors = colorClasses[props.color];
  
  return (
    <div className={`group relative px-3 sm:px-4 py-3 sm:py-4 rounded-xl sm:rounded-2xl border-2 ${colors.bg} ${colors.border} transition-all duration-200 hover:scale-[1.03] hover:shadow-lg`}>
      <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-2.5">
        <div className={colors.icon}>
          {props.icon}
        </div>
        <span className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wide ${colors.label}`}>
          {props.label}
        </span>
      </div>
      <div className={`font-bold text-sm sm:text-base lg:text-lg ${colors.value} break-words`}>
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
