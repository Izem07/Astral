'use client';

import React, { useState } from 'react';

interface MangaCoverProps {
  src: string;
  isbn13?: string;
  title: string;
  publisher: string;
  className?: string;
}

export function MangaCover({ src, isbn13, title, publisher, className = '' }: MangaCoverProps) {
  const [stage, setStage] = useState<'openlibrary' | 'fallbackSrc' | 'typographic'>(
    isbn13 ? 'openlibrary' : src ? 'fallbackSrc' : 'typographic'
  );

  if (stage === 'typographic') {
    return (
      <div
        className={`flex flex-col justify-between bg-gradient-to-br from-[#1E293B] to-[#0F172A] p-2 text-left ring-1 ring-white/10 ${className}`}
      >
        <span className="inline-block w-fit rounded bg-[#0EA5E9]/20 px-1 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#38BDF8]">
          {publisher}
        </span>
        <span className="line-clamp-3 text-[10px] font-bold leading-tight text-white">
          {title}
        </span>
      </div>
    );
  }

  const currentSrc =
    stage === 'openlibrary' && isbn13
      ? `https://covers.openlibrary.org/b/isbn/${isbn13}-L.jpg?default=false`
      : src;

  return (
    <img
      src={currentSrc}
      alt=""
      onError={() => {
        if (stage === 'openlibrary' && src) {
          setStage('fallbackSrc');
        } else {
          setStage('typographic');
        }
      }}
      className={`object-cover object-top ${className}`}
    />
  );
}
