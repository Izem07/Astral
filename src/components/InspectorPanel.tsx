'use client';

import React from 'react';
import { MangaSeries, MangaVolume } from '@/types/manga';
import { MangaCover } from './MangaCover';

interface InspectorPanelProps {
  volume: MangaVolume;
  series: MangaSeries;
}

const ExternalSvg = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3 shrink-0 text-slate-500">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3" />
  </svg>
);

export function InspectorPanel({ volume, series }: InspectorPanelProps) {
  const sortedOffers = [...volume.listings].sort((a, b) => a.price - b.price);

  return (
    <aside className="w-full shrink-0">
      <div className="sticky top-[76px] rounded-md border border-white/10 bg-[#151B2B] p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold leading-snug text-[#F8FAFC]">{volume.title}</h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {series.author} • {series.status}
            </p>
          </div>
          <span className="shrink-0 rounded bg-[#0B0E17] px-2 py-0.5 text-[11px] font-semibold text-[#38BDF8]">
            {volume.format}
          </span>
        </div>

        <div className="relative mt-3 flex h-56 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-[#0B0E17]">
          <MangaCover
            src={series.coverUrl}
            isbn13={volume.isbn13}
            title={volume.title}
            publisher={series.publisher}
            className="aspect-[2/3] w-32 rounded shadow-2xl"
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-md border border-white/10 bg-[#0B0E17]/70 p-2.5 text-[11px]">
          <div>
            <span className="text-slate-500">Publisher</span>
            <div className="truncate font-semibold text-slate-200">{series.publisher}</div>
          </div>
          <div>
            <span className="text-slate-500">ISBN-13</span>
            <div className="font-mono font-semibold text-slate-200">{volume.isbn13}</div>
          </div>
          <div>
            <span className="text-slate-500">Historical Low</span>
            <div className="font-semibold text-[#22C55E]">
              ${volume.historicalLow.toFixed(2)} ({volume.historicalLowDate})
            </div>
          </div>
          <div>
            <span className="text-slate-500">MSRP</span>
            <div className="font-semibold text-slate-200">${volume.msrp.toFixed(2)}</div>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">Price history</span>
            <span className="text-[10px] text-slate-500">vs. ${volume.msrp.toFixed(2)} MSRP</span>
          </div>
          <div className="flex h-14 items-end gap-1.5 rounded-md border border-white/10 bg-[#0B0E17]/70 px-2.5 py-2">
            {volume.priceHistory.map((pt) => {
              const heightPct = Math.max(18, Math.round((pt.price / volume.msrp) * 100));
              const isLow = pt.price <= volume.historicalLow;
              return (
                <div
                  key={pt.date}
                  className="group relative flex flex-1 flex-col items-center justify-end h-full"
                  title={`${pt.date}: $${pt.price.toFixed(2)} (${pt.storeName})`}
                >
                  <div
                    className={`w-full rounded-t transition-opacity group-hover:opacity-100 ${
                      isLow ? 'bg-[#22C55E]' : 'bg-[#0EA5E9]/70'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">Current offers ({sortedOffers.length})</span>
          </div>

          <div className="space-y-1.5">
            {sortedOffers.map((offer, i) => {
              const isBest = i === 0;
              return (
                <a
                  key={offer.storeId}
                  href={offer.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-xs transition ${
                    isBest
                      ? 'border-[#22C55E]/40 bg-[#0B0E17] hover:border-[#22C55E]'
                      : 'border-white/10 bg-[#0B0E17]/60 hover:border-[#0EA5E9]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-[#F8FAFC]">{offer.storeName}</div>
                    <div className="text-[10px] text-slate-400">{offer.stock}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        isBest ? 'bg-[#22C55E]/20 text-[#22C55E]' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      -{offer.discountPercent}%
                    </span>
                    <span className={`font-bold ${isBest ? 'text-[#22C55E]' : 'text-[#F8FAFC]'}`}>
                      ${offer.price.toFixed(2)}
                    </span>
                    <ExternalSvg />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
