'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface HeroSlideProduct {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  price: string | number;
  originalPrice?: string | number | null;
  status: string;
  scale?: string | null;
  images?: { imageUrl: string }[];
  category?: { name: string };
  series?: { name: string };
  manufacturer?: { name: string };
}

const SLIDE_THEMES = [
  'from-red-900 via-rose-950 to-neutral-950',
  'from-indigo-950 via-slate-900 to-cyan-950',
  'from-purple-950 via-fuchsia-950 to-slate-950',
  'from-amber-900 via-stone-900 to-neutral-950',
  'from-emerald-950 via-teal-950 to-slate-950',
];

function BannerCard({
  item,
  themeIndex,
  isActive,
}: {
  item: HeroSlideProduct;
  themeIndex: number;
  isActive: boolean;
}) {
  const isPreorder = item.status === 'PRE_ORDER';
  const theme = SLIDE_THEMES[themeIndex % SLIDE_THEMES.length];

  return (
    <Link
      href={`/products/${item.slug}`}
      draggable={false}
      className={`relative block w-full h-[230px] sm:h-[290px] md:h-[330px] rounded-2xl overflow-hidden bg-gradient-to-r ${theme} border border-white/10 shadow-2xl transition-all duration-500 ${
        isActive ? 'opacity-100 scale-100' : 'opacity-45 hover:opacity-70 scale-[0.97]'
      }`}
    >
      <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />

      <div className="relative z-10 h-full grid grid-cols-12 items-center gap-3 p-4 sm:p-6 md:p-8">
        {/* Left Promo Text */}
        <div className="col-span-7 flex flex-col justify-between h-full py-1">
          <div className="space-y-2">
            <span
              className={`inline-block px-2.5 py-0.5 rounded text-[10px] sm:text-xs font-bold tracking-wide ${
                isPreorder ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
              }`}
            >
              {isPreorder ? 'Akiba Pre-order Bonus' : 'Chính Hãng Có Sẵn'}
            </span>

            <p className="text-[11px] sm:text-xs font-bold text-amber-300 uppercase tracking-wider truncate">
              {item.series?.name || item.category?.name || 'Akiba Store'}
            </p>

            <h2 className="text-base sm:text-xl md:text-2xl font-black text-white leading-snug line-clamp-2 drop-shadow">
              {item.name}
            </h2>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-200">
              {item.manufacturer?.name && (
                <span className="px-2 py-0.5 rounded bg-white/15 font-semibold">
                  {item.manufacturer.name}
                </span>
              )}
              {item.scale && (
                <span className="px-2 py-0.5 rounded bg-black/40 font-semibold">
                  {item.scale}
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-lg sm:text-2xl font-black text-amber-400">
                {Number(item.price).toLocaleString('vi-VN')} đ
              </span>
              {item.originalPrice && Number(item.originalPrice) > Number(item.price) && (
                <span className="text-xs text-gray-400 line-through">
                  {Number(item.originalPrice).toLocaleString('vi-VN')} đ
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Product Image */}
        <div className="col-span-5 h-full flex items-center justify-end">
          <div className="relative h-full aspect-[4/5] max-w-full rounded-xl overflow-hidden shadow-xl border border-white/15 bg-slate-900">
            <Image
              src={item.images?.[0]?.imageUrl || '/images/products/gojo-shibuya.jpg'}
              alt={item.name}
              fill
              priority={isActive}
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function HeroSlider({ slides }: { slides: HeroSlideProduct[] }) {
  const safeSlides = slides.length > 0 ? slides : [];
  const total = safeSlides.length;

  // Triple slides for seamless infinite horizontal sliding
  const extendedSlides = total > 1 ? [...safeSlides, ...safeSlides, ...safeSlides] : safeSlides;

  const [trackIndex, setTrackIndex] = useState(total > 1 ? total : 0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setAnimate(true);
    setTrackIndex((prev) => prev + 1);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setAnimate(true);
    setTrackIndex((prev) => prev - 1);
  }, [total]);

  const goToDot = (dotIdx: number) => {
    if (total <= 1) return;
    setAnimate(true);
    setTrackIndex(total + dotIdx);
  };

  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = setInterval(goNext, 4500);
    return () => clearInterval(timer);
  }, [total, paused, goNext]);

  // Silently re-center into the middle clone set after smooth transition finishes
  const handleTransitionEnd = () => {
    if (total <= 1) return;
    if (trackIndex >= total * 2) {
      setAnimate(false);
      setTrackIndex(trackIndex - total);
    } else if (trackIndex < total) {
      setAnimate(false);
      setTrackIndex(trackIndex + total);
    }
  };

  if (total === 0) return null;

  const activeDot = total > 1 ? ((trackIndex % total) + total) % total : 0;

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="bg-neutral-900 py-5 sm:py-6 overflow-hidden border-b border-neutral-800"
    >
      {/* Responsive slide width CSS variable */}
      <div className="relative w-full overflow-hidden [--slide-w:90%] sm:[--slide-w:76%] lg:[--slide-w:56%]">
        {/* Sliding Track */}
        <div
          onTransitionEnd={handleTransitionEnd}
          style={{
            transform: `translateX(calc(50% - var(--slide-w) / 2 - ${trackIndex} * (var(--slide-w) + 16px)))`,
          }}
          className={`flex items-center gap-4 ${
            animate ? 'transition-transform duration-700 ease-out' : 'transition-none'
          }`}
        >
          {extendedSlides.map((item, idx) => {
            const logicalIdx = total > 1 ? idx % total : 0;
            const isActive = idx === trackIndex;
            return (
              <div
                key={`${item.id}-${idx}`}
                style={{ width: 'var(--slide-w)' }}
                className="flex-shrink-0"
              >
                <BannerCard item={item} themeIndex={logicalIdx} isActive={isActive} />
              </div>
            );
          })}
        </div>

        {/* Left / Right Circular Navigation Buttons anchored around center slide */}
        {total > 1 && (
          <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[var(--slide-w)] z-20 flex items-center justify-between">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Banner trước"
              className="pointer-events-auto -ml-3 sm:-ml-5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-gray-100 text-amber-600 shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Banner tiếp theo"
              className="pointer-events-auto -mr-3 sm:-mr-5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-gray-100 text-amber-600 shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Dots + Play/Pause */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          {safeSlides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goToDot(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeDot ? 'w-6 bg-amber-500' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Tiếp tục chạy' : 'Tạm dừng'}
            className="ml-1.5 text-white/70 hover:text-white transition-colors"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}
    </section>
  );
}
