"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  photos: string[];
  title: string;
}

export default function PcGamerGalleryClient({ photos, title }: Props) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (!photos || photos.length === 0) return null;

  const safeIdx = Math.min(activeIdx, photos.length - 1);
  const current = photos[safeIdx];

  const goPrev = () => setActiveIdx((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  const goNext = () => setActiveIdx((prev) => (prev === photos.length - 1 ? 0 : prev + 1));

  return (
    <div className="space-y-2.5">
      <div className="relative border-2 border-zinc-950 bg-zinc-950 overflow-hidden aspect-[16/10]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current}
          alt={`${title} — foto ${safeIdx + 1} de ${photos.length}`}
          className="w-full h-full object-cover"
        />

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/80 hover:bg-black text-white border border-zinc-600 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Próxima foto"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/80 hover:bg-black text-white border border-zinc-600 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-2.5 right-2.5 bg-black/85 text-white px-2.5 py-1 font-mono text-[11px] font-bold border border-zinc-700">
              {safeIdx + 1} / {photos.length}
            </div>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
          {photos.map((url, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`aspect-[16/10] overflow-hidden border-2 bg-zinc-950 cursor-pointer transition-all ${
                  isSelected
                    ? "border-zinc-950 opacity-100"
                    : "border-zinc-300 opacity-65 hover:opacity-100"
                }`}
                aria-label={`Ver foto ${idx + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
