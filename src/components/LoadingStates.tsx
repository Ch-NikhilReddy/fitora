import { Leaf } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

type RouteLoadingScreenProps = {
  active: boolean;
  message?: string;
};

export function RouteLoadingScreen({
  active,
  message = "Preparing fresh picks",
}: RouteLoadingScreenProps) {
  const [mounted, setMounted] = useState(active);

  useEffect(() => {
    if (active) {
      setMounted(true);
      return undefined;
    }

    const timeout = window.setTimeout(() => setMounted(false), 360);
    return () => window.clearTimeout(timeout);
  }, [active]);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-0 z-[99990] grid place-items-center overflow-hidden transition-opacity duration-300",
        active ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--cream)_0%,#fff8ec_45%,var(--sand)_100%)]" />
      <div className="absolute inset-x-0 top-16 h-px bg-[var(--maroon)]/10" />
      <div className="absolute inset-x-0 bottom-20 h-px bg-[var(--maroon)]/10" />

      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="harvest-loader relative grid h-32 w-32 place-items-center sm:h-36 sm:w-36">
          <span className="loader-grain loader-grain-one" aria-hidden="true" />
          <span className="loader-grain loader-grain-two" aria-hidden="true" />
          <span className="loader-grain loader-grain-three" aria-hidden="true" />
          <div className="relative grid h-24 w-24 place-items-center overflow-hidden rounded-full border border-[var(--maroon)]/10 bg-white shadow-[var(--shadow-card)] sm:h-28 sm:w-28">
            <span className="loader-orbit" aria-hidden="true" />
            <img
              src="/logo1.webp"
              alt=""
              className="relative h-16 w-16 object-contain sm:h-20 sm:w-20"
            />
          </div>
        </div>
        <p className="mt-4 font-display text-3xl text-[var(--maroon)] sm:text-4xl">{message}</p>
        <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-[var(--maroon)]/10">
          <span className="loader-bar block h-full rounded-full bg-[var(--crimson)]" />
        </div>
      </div>
    </div>
  );
}

type ProductGridSkeletonProps = {
  count?: number;
  className?: string;
};

export function ProductGridSkeleton({ count = 6, className }: ProductGridSkeletonProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading products"
      className={cn("grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3", className)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="reveal-up overflow-hidden rounded-2xl border border-[var(--ink)]/8 bg-white sm:rounded-3xl"
          style={{ animationDelay: `${Math.min(index, 9) * 55}ms` }}
        >
          <div className="grid aspect-square place-items-center bg-gradient-to-br from-[var(--sand)] via-[#fce5b8] to-[var(--amber)]/35 p-6">
            <div
              className="shimmer-surface h-24 w-24 rounded-full sm:h-32 sm:w-32"
              aria-hidden="true"
            />
          </div>
          <div className="space-y-3 p-3 sm:p-5">
            <SkeletonBar className="h-6 w-4/5 rounded-full" />
            <SkeletonBar className="h-3 w-3/5 rounded-full" />
            <div className="flex items-end justify-between pt-2">
              <div className="space-y-2">
                <SkeletonBar className="h-3 w-14 rounded-full" />
                <SkeletonBar className="h-6 w-20 rounded-full" />
              </div>
              <SkeletonBar className="h-10 w-10 rounded-full" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">Loading products...</span>
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div className="page-enter min-h-screen bg-[var(--cream)] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SkeletonBar className="mb-8 h-5 w-28 rounded-full" />
        <div className="grid gap-8 sm:gap-12 md:grid-cols-2 lg:gap-20">
          <div className="overflow-hidden rounded-2xl border border-[var(--ink)]/8 bg-gradient-to-br from-[var(--sand)] via-[#fce5b8] to-[var(--amber)]/35 p-8 sm:rounded-3xl sm:p-12">
            <div className="shimmer-surface aspect-square rounded-full" />
          </div>
          <div className="flex flex-col justify-center">
            <SkeletonBar className="mb-4 h-4 w-24 rounded-full" />
            <SkeletonBar className="mb-3 h-12 w-4/5 rounded-2xl sm:h-16" />
            <SkeletonBar className="mb-8 h-8 w-36 rounded-full" />
            <div className="mb-8 flex gap-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <SkeletonBar key={index} className="h-5 w-5 rounded-full" />
              ))}
            </div>
            <div className="mb-8 space-y-3">
              <SkeletonBar className="h-4 w-full rounded-full" />
              <SkeletonBar className="h-4 w-11/12 rounded-full" />
              <SkeletonBar className="h-4 w-3/4 rounded-full" />
            </div>
            <div className="mb-8 flex flex-wrap gap-3">
              <SkeletonBar className="h-12 w-24 rounded-xl" />
              <SkeletonBar className="h-12 w-24 rounded-xl" />
              <SkeletonBar className="h-12 w-24 rounded-xl" />
            </div>
            <div className="flex flex-wrap gap-4">
              <SkeletonBar className="h-12 w-36 rounded-full" />
              <SkeletonBar className="h-12 min-w-[220px] flex-1 rounded-full" />
            </div>
          </div>
        </div>
        <span className="sr-only">Loading product details...</span>
      </div>
    </div>
  );
}

export function HarvestLoadingPanel({
  message = "Loading harvest",
  className,
}: {
  message?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center py-20 text-center", className)}
    >
      <div className="relative mb-5 grid h-16 w-16 place-items-center rounded-full bg-white shadow-[var(--shadow-card)]">
        <Leaf className="h-7 w-7 text-[var(--crimson)]" />
        <span className="loader-orbit" aria-hidden="true" />
      </div>
      <div className="font-display text-3xl text-[var(--maroon)]">{message}</div>
      <div className="mt-4 h-1.5 w-40 overflow-hidden rounded-full bg-[var(--maroon)]/10">
        <span className="loader-bar block h-full rounded-full bg-[var(--crimson)]" />
      </div>
    </div>
  );
}

function SkeletonBar({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div className={cn("shimmer-surface", className)} style={style} aria-hidden="true" />;
}
