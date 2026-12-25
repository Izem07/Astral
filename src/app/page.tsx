'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Tag,
  TrendingDown,
  ExternalLink,
  BookOpen,
  Bell,
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { MANGA_SERIES } from '@/data/manga';
import { FormatType, MangaSeries, MangaVolume } from '@/types/manga';

interface VolumeWithSeries {
  volume: MangaVolume;
  series: MangaSeries;
}

const FORMATS: ('All' | FormatType)[] = ['All', 'Paperback', 'Deluxe', 'Box Set', 'Digital'];

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'All' | FormatType>('All');
  const [onlyHistoricalLow, setOnlyHistoricalLow] = useState(false);
  const [selectedItem, setSelectedItem] = useState<VolumeWithSeries | null>(null);
  const [alertEmail, setAlertEmail] = useState('');
  const [alertSaved, setAlertSaved] = useState(false);

  const allVolumes: VolumeWithSeries[] = useMemo(() => {
    return MANGA_SERIES.flatMap((series) =>
      series.volumes.map((volume) => ({ volume, series }))
    );
  }, []);

  const filteredVolumes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allVolumes
      .filter(({ volume, series }) => {
        if (selectedFormat !== 'All' && volume.format !== selectedFormat) return false;
        if (onlyHistoricalLow && !volume.isHistoricalLow) return false;
        if (!q) return true;
        return (
          volume.title.toLowerCase().includes(q) ||
          series.title.toLowerCase().includes(q) ||
          series.author.toLowerCase().includes(q) ||
          series.publisher.toLowerCase().includes(q) ||
          volume.isbn13.includes(q)
        );
      })
      .sort((a, b) => b.volume.discountPercent - a.volume.discountPercent);
  }, [allVolumes, search, selectedFormat, onlyHistoricalLow]);

  const handleSaveAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    setAlertSaved(true);
    setTimeout(() => {
      setAlertSaved(false);
      setAlertEmail('');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#141720]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                manga<span className="text-emerald-400">.deals</span>
              </span>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                Price comparison &amp; historical lows for manga
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search series, volume, author, or ISBN-13..."
              className="w-full rounded-lg border border-slate-700/80 bg-[#0f1117] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="hidden items-center gap-2 text-xs text-slate-400 md:flex">
            <span className="rounded-md bg-slate-800/80 px-2.5 py-1.5">
              Tracking <strong className="text-white">{allVolumes.length}</strong> editions
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Hero / Filter Bar */}
        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#161a24] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {FORMATS.map((fmt) => (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  selectedFormat === fmt
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <button
            onClick={() => setOnlyHistoricalLow((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              onlyHistoricalLow
                ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/50'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
            }`}
          >
            <TrendingDown className="h-3.5 w-3.5" />
            Historical Lows Only
          </button>
        </div>

        {/* Deals Grid */}
        {filteredVolumes.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#161a24] p-12 text-center">
            <p className="text-sm text-slate-400">No manga deals match your filters.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVolumes.map(({ volume, series }) => {
              const bestStore = [...volume.listings].sort((a, b) => a.price - b.price)[0];
              return (
                <div
                  key={volume.id}
                  onClick={() => setSelectedItem({ volume, series })}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-slate-800/90 bg-[#161a24] transition hover:border-emerald-500/50 hover:bg-[#1a1f2c]"
                >
                  <div className="flex gap-4 p-4">
                    {/* Cover */}
                    <div className="relative h-32 w-22 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                      <img
                        src={series.coverUrl}
                        alt={volume.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute left-1.5 top-1.5 rounded bg-emerald-500 px-1.5 py-0.5 text-[11px] font-bold text-slate-950">
                        -{volume.discountPercent}%
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                            {volume.format}
                          </span>
                          <span className="text-[11px] text-slate-400">{series.publisher}</span>
                        </div>

                        <h2 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-emerald-400">
                          {volume.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-400">{series.author}</p>
                      </div>

                      <div className="mt-3 flex items-end justify-between border-t border-slate-800/80 pt-2.5">
                        <div>
                          {volume.isHistoricalLow && (
                            <span className="mb-1 inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-500/30">
                              <Sparkles className="h-2.5 w-2.5" />
                              Historical Low
                            </span>
                          )}
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold text-emerald-400">
                              ${volume.currentBestPrice.toFixed(2)}
                            </span>
                            <span className="text-xs text-slate-500 line-through">
                              ${volume.msrp.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-[11px] font-medium text-slate-300">
                            {bestStore?.storeName}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {volume.listings.length} stores
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Price Comparison & History Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#161a24] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-4">
                <img
                  src={selectedItem.series.coverUrl}
                  alt={selectedItem.volume.title}
                  className="h-28 w-20 rounded-lg object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
                      {selectedItem.volume.format}
                    </span>
                    <span className="text-xs text-slate-400">
                      ISBN-13: {selectedItem.volume.isbn13}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-white">
                    {selectedItem.volume.title}
                  </h2>
                  <p className="text-sm text-slate-400">
                    {selectedItem.series.author} • {selectedItem.series.publisher}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <span className="text-slate-400">
                      MSRP: <strong className="text-slate-200">${selectedItem.volume.msrp.toFixed(2)}</strong>
                    </span>
                    <span className="text-amber-300">
                      Historical Low:{' '}
                      <strong>${selectedItem.volume.historicalLow.toFixed(2)}</strong> (
                      {selectedItem.volume.historicalLowDate})
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Store Listings */}
            <div className="mt-6">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <Tag className="h-4 w-4 text-emerald-400" />
                Compare Store Prices
              </h3>
              <div className="space-y-2">
                {[...selectedItem.volume.listings]
                  .sort((a, b) => a.price - b.price)
                  .map((listing) => (
                    <div
                      key={listing.storeId}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0f1117] px-4 py-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">{listing.storeName}</span>
                          <span
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                              listing.stock === 'In Stock'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {listing.stock === 'In Stock' ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <AlertTriangle className="h-3 w-3" />
                            )}
                            {listing.stock}
                          </span>
                        </div>
                        {listing.shippingNote && (
                          <p className="mt-0.5 text-xs text-slate-400">{listing.shippingNote}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-base font-bold text-emerald-400">
                            ${listing.price.toFixed(2)}
                          </span>
                          {listing.discountPercent > 0 && (
                            <span className="ml-2 rounded bg-emerald-500/15 px-1.5 py-0.5 text-xs font-semibold text-emerald-400">
                              -{listing.discountPercent}%
                            </span>
                          )}
                        </div>
                        <a
                          href={listing.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                        >
                          Visit
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Price History */}
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold text-white">Price History</h3>
              <div className="rounded-xl border border-slate-800 bg-[#0f1117] p-4">
                <div className="flex items-end justify-between gap-2 h-24">
                  {selectedItem.volume.priceHistory.map((pt) => {
                    const max = selectedItem.volume.msrp;
                    const heightPct = Math.max(15, Math.round((pt.price / max) * 100));
                    return (
                      <div key={pt.date} className="flex flex-1 flex-col items-center gap-1">
                        <span className="text-[10px] font-medium text-emerald-400">
                          ${pt.price.toFixed(2)}
                        </span>
                        <div
                          className="w-full max-w-[36px] rounded-t bg-emerald-500/60"
                          style={{ height: `${heightPct}%` }}
                          title={`${pt.date} — $${pt.price.toFixed(2)} (${pt.storeName})`}
                        />
                        <span className="text-[10px] text-slate-500">{pt.date.slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Price Alert Form */}
            <form
              onSubmit={handleSaveAlert}
              className="mt-6 flex flex-col gap-2 rounded-xl border border-slate-800 bg-[#0f1117] p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Bell className="h-4 w-4 text-amber-400" />
                <span>Notify me on price drop:</span>
              </div>
              <input
                type="email"
                required
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-lg border border-slate-700 bg-[#161a24] px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
              >
                {alertSaved ? 'Alert Set!' : 'Set Alert'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
