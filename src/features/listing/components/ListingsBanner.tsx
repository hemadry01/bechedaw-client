import { cn } from "@/lib/utils";

/** Line-art shopping cart used in the Browse Listings hero. */
function CartIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 180"
      role="img"
      aria-label="A shopping cart filled with boxes"
      className={cn("h-auto w-full", className)}
    >
      <defs>
        <clipPath id="listings-banner-basket">
          <path d="M44 66 176 54 160 122 62 130Z" />
        </clipPath>
      </defs>

      {/* ground shadow */}
      <ellipse cx="120" cy="168" rx="86" ry="7" fill="#0f1c2d" opacity="0.06" />

      {/* cardboard boxes */}
      <g>
        {/* tall box (back) */}
        <path d="M120 22 158 16 170 22 132 28Z" fill="#fbeed6" />
        <path d="M158 16 170 22 170 64 158 70Z" fill="#e6c797" />
        <path d="M120 22 158 16 158 70 120 76Z" fill="#f6e3c4" />
        {/* wide box (front) */}
        <path d="M64 52 112 45 124 52 76 59Z" fill="#fbeed6" />
        <path d="M112 45 124 52 124 88 112 95Z" fill="#e6c797" />
        <path d="M64 52 112 45 112 95 64 102Z" fill="#f6e3c4" />
      </g>

      {/* handle */}
      <path
        d="M182 50C204 42 214 30 236 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M226 22 246 10"
        stroke="currentColor"
        strokeWidth="11"
        strokeLinecap="round"
      />

      {/* basket wires */}
      <g
        clipPath="url(#listings-banner-basket)"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.7"
      >
        {[56, 68, 80, 92, 104, 116, 128, 140, 152, 164].map((x) => (
          <path key={x} d={`M${x} 44V140`} />
        ))}
        <path d="M30 84H190" />
        <path d="M30 101H190" />
        <path d="M30 117H190" />
      </g>

      {/* basket frame */}
      <path
        d="M44 66 176 54 160 122 62 130Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M38 62 182 50"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* legs and wheels */}
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        <path d="M70 130 67 148" />
        <path d="M140 124 143 142" />
      </g>
      <g fill="#fff" stroke="currentColor" strokeWidth="4">
        <circle cx="66" cy="156" r="9" />
        <circle cx="144" cy="150" r="8" />
      </g>
      <circle cx="66" cy="156" r="3" fill="currentColor" />
      <circle cx="144" cy="150" r="2.5" fill="currentColor" />

      {/* motion dashes */}
      <g
        stroke="#0f1c2d"
        strokeWidth="6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M14 34 32 26" />
        <path d="M20 52 40 44" />
        <path d="M38 22 52 16" />
      </g>
    </svg>
  );
}

/** Hero banner shown at the top of the Browse Listings page. */
function ListingsBanner() {
  return (
    <section
      aria-labelledby="browse-listings-heading"
      className="relative isolate overflow-hidden rounded-2xl bg-[#eefaf3]"
    >
      {/* decorative background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1240 170"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      >
        <path
          d="M980 170c8-38 40-56 82-62 48-6 74-28 100-50 24-20 54-30 86-20 24 8 26 28 6 42-22 16-54 20-82 16-32-4-52 8-68 24-14 14-34 20-56 18-26-2-46 8-56 24l-12 8Z"
          fill="#d9f3e6"
        />
        <circle cx="1188" cy="38" r="10" fill="#c9eeda" />
      </svg>

      <div className="relative flex items-center justify-between gap-6 px-6 py-7 sm:px-10 md:py-8 lg:px-14">
        <div>
          <h1
            id="browse-listings-heading"
            className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[44px]"
          >
            Browse <span className="text-brand">Listings</span>
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Discover amazing second-hand products from our community
          </p>
        </div>

        <CartIllustration className="hidden w-[190px] shrink-0 text-brand sm:block lg:w-[230px]" />
      </div>
    </section>
  );
}

export { ListingsBanner };
