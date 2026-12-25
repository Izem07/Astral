'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { FormatType, MangaSeries, MangaVolume } from '@/types/manga';
import { DealRow } from '@/components/DealRow';
import { InspectorPanel } from '@/components/InspectorPanel';

interface VolumeWithSeries {
  volume: MangaVolume;
  series: MangaSeries;
}

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'All' | FormatType>('All');
  const [activePreset, setActivePreset] = useState<string>('Best deals');
  const [sortBy, setSortBy] = useState<'discount' | 'price'>('discount');
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());
  const [alertIds, setAlertIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);
  const [seriesList, setSeriesList] = useState<MangaSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState<VolumeWithSeries | null>(null);

  useEffect(() => {
    const basePath =
      process.env.NEXT_PUBLIC_BASE_PATH ??
      (process.env.NODE_ENV === 'production' ? '/Astral' : '');
    fetch(`${basePath}/api/deals`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.series)) setSeriesList(data.series);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Hydrate wishlist & alerts from localStorage
  useEffect(() => {
    try {
      const savedWish = localStorage.getItem('manga-deals-wishlist');
      const savedAlerts = localStorage.getItem('manga-deals-alerts');
      if (savedWish) setWishlistedIds(new Set(JSON.parse(savedWish)));
      if (savedAlerts) setAlertIds(new Set(JSON.parse(savedAlerts)));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2200);
  };

  const toggleWishlist = (id: string, title: string) => {
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast(`Removed ${title} from wishlist`);
      } else {
        next.add(id);
        showToast(`Added ${title} to wishlist`);
      }
      try {
        localStorage.setItem('manga-deals-wishlist', JSON.stringify([...next]));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const toggleAlert = (id: string, title: string) => {
    setAlertIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast(`Price alert disabled for ${title}`);
      } else {
        next.add(id);
        showToast(`Price alert set for ${title}`);
      }
      try {
        localStorage.setItem('manga-deals-alerts', JSON.stringify([...next]));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const allItems: VolumeWithSeries[] = useMemo(
    () => seriesList.flatMap((series) => series.volumes.map((volume) => ({ volume, series }))),
    [seriesList]
  );

  // Derive formats dynamically from data
  const availableFormats: ('All' | FormatType)[] = useMemo(() => {
    const unique = Array.from(new Set(allItems.map((i) => i.volume.format)));
    return ['All', ...unique];
  }, [allItems]);

  // Derive store presets dynamically from unique storeName values in listings
  const storeNames: string[] = useMemo(() => {
    const set = new Set<string>();
    allItems.forEach(({ volume }) => volume.listings.forEach((l) => set.add(l.storeName)));
    return Array.from(set);
  }, [allItems]);

  const presets = useMemo(
    () => ['Best deals', 'Historical lows', '40%+ off', ...storeNames],
    [storeNames]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems
      .filter(({ volume, series }) => {
        if (selectedFormat !== 'All' && volume.format !== selectedFormat) return false;
        if (activePreset === 'Historical lows' && !volume.isHistoricalLow) return false;
        if (activePreset === '40%+ off' && volume.discountPercent < 40) return false;
        if (
          storeNames.includes(activePreset) &&
          !volume.listings.some((l) => l.storeName === activePreset)
        ) {
          return false;
        }
        if (!q) return true;
        return (
          volume.title.toLowerCase().includes(q) ||
          series.title.toLowerCase().includes(q) ||
          series.author.toLowerCase().includes(q) ||
          series.publisher.toLowerCase().includes(q) ||
          volume.isbn13.includes(q)
        );
      })
      .sort((a, b) =>
        sortBy === 'price'
          ? a.volume.currentBestPrice - b.volume.currentBestPrice
          : b.volume.discountPercent - a.volume.discountPercent
      );
  }, [allItems, search, selectedFormat, activePreset, storeNames, sortBy]);

  const inspected = useMemo(() => {
    if (activeItem && filteredItems.some((i) => i.volume.id === activeItem.volume.id)) {
      return activeItem;
    }
    return filteredItems[0] ?? null;
  }, [activeItem, filteredItems]);

  const resetFilters = () => {
    setSearch('');
    setSelectedFormat('All');
    setActivePreset('Best deals');
  };

  return (
    <div className="min-h-screen bg-[#0B0E17] text-[#F8FAFC] [font-variant-numeric:tabular-nums]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-md border border-[#0EA5E9]/40 bg-[#131826] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Sticky Main Navigation Bar */}
      <header className="sticky top-0 z-30 h-[60px] border-b border-white/[0.08] bg-[#131826]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-4 px-4">
          <button
            onClick={resetFilters}
            className="text-lg font-extrabold tracking-tight text-[#F8FAFC]"
          >
            MANGA<span className="text-[#0EA5E9]">.DEALS</span>
          </button>

          <div className="flex flex-1 items-center justify-end gap-3">
            <div className="relative w-full max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search manga title, author, publisher, or ISBN..."
                className="w-full rounded-md border border-[#2A344A] bg-[#0B0E17] py-1.5 pl-3 pr-8 text-xs text-[#F8FAFC] placeholder-slate-500 transition focus:border-[#0EA5E9] focus:outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="hidden items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#181E2E] px-2.5 py-1.5 text-xs text-slate-300 sm:flex">
              <svg viewBox="0 0 24 24" fill={wishlistedIds.size > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className={`h-3.5 w-3.5 ${wishlistedIds.size > 0 ? 'text-[#EF4444]' : 'text-slate-400'}`}>
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span className="font-semibold">{wishlistedIds.size}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="mx-auto max-w-[1380px] px-4 py-5">
        {/* Format Selector Strip */}
        <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {availableFormats.map((fmt) => {
            const active = selectedFormat === fmt;
            return (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className={`flex items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'border-[#0EA5E9] bg-[#181E2E] text-[#F8FAFC]'
                    : 'border-white/[0.08] bg-[#131826] text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                <span
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                    active ? 'border-[#0EA5E9]' : 'border-slate-600'
                  }`}
                >
                  {active && <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />}
                </span>
                <span className="truncate">{fmt === 'All' ? 'All formats' : fmt}</span>
              </button>
            );
          })}
        </div>

        {/* Hero & Dynamic Presets */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">Best manga deals</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-slate-400">Presets:</span>
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => setActivePreset(preset)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  activePreset === preset
                    ? 'bg-[#F8FAFC] text-[#0B0E17]'
                    : 'border border-white/[0.08] bg-[#131826] text-slate-300 hover:border-white/20 hover:bg-[#1F273B]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-toolbar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3 text-xs">
          <div className="flex items-center gap-3 text-slate-400">
            <span>
              Showing <strong className="text-[#F8FAFC]">{filteredItems.length}</strong> manga deals
            </span>
            {(selectedFormat !== 'All' || activePreset !== 'Best deals' || search) && (
              <button onClick={resetFilters} className="text-[#0EA5E9] hover:underline">
                Reset filters
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'discount' | 'price')}
              className="rounded-md border border-[#2A344A] bg-[#131826] px-2.5 py-1 text-xs font-medium text-[#F8FAFC] focus:border-[#0EA5E9] focus:outline-none"
            >
              <option value="discount">Biggest % discount</option>
              <option value="price">Lowest price</option>
            </select>
          </div>
        </div>

        {/* Two-Column Main Workspace */}
        {loading ? (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-2">
              {[0, 1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[108px] animate-pulse rounded-md border border-white/10 bg-[#151B2B]"
                />
              ))}
            </div>
            <div className="h-[420px] animate-pulse rounded-md border border-white/10 bg-[#151B2B]" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-white/[0.08] bg-[#131826] py-16 text-center">
            <h3 className="text-sm font-bold text-[#F8FAFC]">No manga deals match your filters</h3>
            <button
              onClick={resetFilters}
              className="mt-4 rounded-md bg-[#0EA5E9] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7]"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-2">
              {filteredItems.map((item) => (
                <DealRow
                  key={item.volume.id}
                  volume={item.volume}
                  series={item.series}
                  isSelected={inspected?.volume.id === item.volume.id}
                  isWishlisted={wishlistedIds.has(item.volume.id)}
                  hasAlert={alertIds.has(item.volume.id)}
                  onSelect={() => setActiveItem(item)}
                  onToggleWishlist={() => toggleWishlist(item.volume.id, item.volume.title)}
                  onToggleAlert={() => toggleAlert(item.volume.id, item.volume.title)}
                />
              ))}
            </div>

            {inspected && (
              <InspectorPanel volume={inspected.volume} series={inspected.series} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
