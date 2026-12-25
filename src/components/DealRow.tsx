'use client';

import React from 'react';
import { MangaSeries, MangaVolume } from '@/types/manga';
import { MangaCover } from './MangaCover';

interface DealRowProps {
  volume: MangaVolume;
  series: MangaSeries;
  isSelected: boolean;
  isWishlisted: boolean;
  hasAlert: boolean;
  onSelect: () => void;
  onToggleWishlist: () => void;
  onToggleAlert: () => void;
}

const FlameSvg = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 shrink-0 text-[#F97316]">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

const HeartSvg = ({ filled }: { filled: boolean }) => (
  <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const BellSvg = ({ filled }: { filled: boolean }) => (
  <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const ExternalSvg = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 shrink-0 text-slate-400">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3" />
  </svg>
);

export function DealRow({
  volume,
  series,
  isSelected,
  isWishlisted,
  hasAlert,
  onSelect,
  onToggleWishlist,
  onToggleAlert,
}: DealRowProps) {
  const bestStore = [...volume.listings].sort((a, b) => a.price - b.price)[0];
  const isHotDeal = volume.discountPercent >= 40;

  return (
    <div
      onMouseEnter={onSelect}
      onClick={onSelect}
      className={`group flex cursor-pointer items-center justify-between gap-4 rounded-md border p-3 transition ${
        isSelected
          ? 'border-[#0EA5E9]/70 bg-[#1F273B]'
          : 'border-white/10 bg-[#151B2B] hover:border-white/20 hover:bg-[#1F273B]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="relative h-[86px] w-[58px] shrink-0 overflow-hidden rounded bg-[#0B0E17]">
          <MangaCover
            src={series.coverUrl}
            isbn13={volume.isbn13}
            title={volume.title}
            publisher={series.publisher}
            className="h-full w-full"
          />
          {volume.volumeNumber !== undefined && (
            <span className="absolute bottom-1 left-1 rounded bg-[#0B0E17]/90 px-1 py-0.5 text-[9px] font-bold text-white ring-1 ring-white/15">
              Vol. {volume.volumeNumber}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            {isHotDeal && <FlameSvg />}
            <h2 className="truncate text-[15px] font-bold text-[#F8FAFC] group-hover:text-[#38BDF8]">
              {volume.title}
            </h2>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <span className="rounded bg-[#0B0E17] px-1.5 py-0.5 font-medium text-slate-300">
              {series.publisher}
            </span>
            <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-slate-300">
              {volume.format}
            </span>
            <span className="hidden text-slate-600 sm:inline">•</span>
            <span className="hidden sm:inline">{series.author}</span>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist();
              }}
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition hover:bg-white/10 ${
                isWishlisted ? 'text-[#EF4444]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <HeartSvg filled={isWishlisted} />
              <span>{isWishlisted ? 'Wishlisted' : 'Wishlist'}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAlert();
              }}
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition hover:bg-white/10 ${
                hasAlert ? 'text-[#F59E0B]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <BellSvg filled={hasAlert} />
              <span>{hasAlert ? 'Alert On' : 'Alert'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <span className="hidden text-xs text-slate-500 line-through sm:inline">
              ${volume.msrp.toFixed(2)}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-xs font-bold text-white ${
                volume.isHistoricalLow ? 'bg-[#16A34A]' : 'bg-[#334155]'
              }`}
            >
              -{volume.discountPercent}%
            </span>
            <span
              className={`text-base font-extrabold ${
                volume.isHistoricalLow ? 'text-[#22C55E]' : 'text-[#F8FAFC]'
              }`}
            >
              ${volume.currentBestPrice.toFixed(2)}
            </span>
          </div>
          {volume.isHistoricalLow && (
            <div className="mt-1 flex justify-end">
              <span className="rounded border border-[#22C55E]/50 bg-[#22C55E]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#22C55E]">
                Historical low
              </span>
            </div>
          )}
        </div>

        {bestStore && (
          <a
            href={bestStore.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="hidden w-32 items-center justify-end gap-1.5 rounded border border-transparent px-2 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/10 hover:bg-[#0B0E17] hover:text-[#38BDF8] md:flex"
          >
            <span className="truncate">{bestStore.storeName}</span>
            <ExternalSvg />
          </a>
        )}
      </div>
    </div>
  );
}
