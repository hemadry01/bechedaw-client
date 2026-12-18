import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function CartIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 440 340"
      role="img"
      aria-label="A shopping cart filled with cardboard boxes"
      className={cn("h-auto w-full", className)}
    >
      <defs>
        <linearGradient id="banner-box-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e9c093" />
          <stop offset="100%" stopColor="#d5a674" />
        </linearGradient>
        <linearGradient id="banner-box-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d9b7" />
          <stop offset="100%" stopColor="#ecc9a1" />
        </linearGradient>
        <linearGradient id="banner-box-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cb9a67" />
          <stop offset="100%" stopColor="#b9834f" />
        </linearGradient>
        <linearGradient id="banner-wire" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b3bcc1" />
          <stop offset="100%" stopColor="#8c979c" />
        </linearGradient>
      </defs>

      {/* motion dashes */}
      <g
        stroke="#0f9d6c"
        strokeWidth="7"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M16 70 42 56" />
        <path d="M8 96 36 82" />
        <path d="M28 42 50 30" />
      </g>

      {/* ground shadow */}
      <ellipse
        cx="212"
        cy="308"
        rx="124"
        ry="11"
        fill="#0f1c2d"
        opacity="0.07"
      />

      {/* handle */}
      <path
        d="M296 124 386 58"
        stroke="url(#banner-wire)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M366 74 400 50"
        stroke="#0f9d6c"
        strokeWidth="20"
        strokeLinecap="round"
      />

      {/* cardboard boxes */}
      {/* tall box (back) */}
      <g>
        <path
          d="M150 74 228 64 254 84 176 94Z"
          fill="url(#banner-box-top)"
        />
        <path
          d="M228 64 254 84 254 246 228 232Z"
          fill="url(#banner-box-side)"
        />
        <path
          d="M150 74 228 64 228 232 150 242Z"
          fill="url(#banner-box-front)"
        />
        <path
          d="M182 71 194 69.5 194 234 182 235.5Z"
          fill="#a9743f"
          opacity="0.28"
        />
        <path
          d="M150 74 176 94 176 252 150 242Z"
          fill="#a9743f"
          opacity="0.12"
        />
      </g>

      {/* small box (front left) */}
      <g>
        <path
          d="M120 100 168 94 184 106 136 112Z"
          fill="url(#banner-box-top)"
        />
        <path
          d="M168 94 184 106 184 222 168 210Z"
          fill="url(#banner-box-side)"
        />
        <path
          d="M120 100 168 94 168 210 120 216Z"
          fill="url(#banner-box-front)"
        />
        <path
          d="M141 97.5 151 96.5 151 212 141 213Z"
          fill="#a9743f"
          opacity="0.28"
        />
      </g>

      {/* wide box (front right) */}
      <g>
        <path
          d="M206 112 280 102 306 122 232 132Z"
          fill="url(#banner-box-top)"
        />
        <path
          d="M280 102 306 122 306 240 280 232Z"
          fill="url(#banner-box-side)"
        />
        <path
          d="M206 112 280 102 280 232 206 242Z"
          fill="url(#banner-box-front)"
        />
        <path
          d="M239 108 253 106.5 253 236 239 237.5Z"
          fill="#a9743f"
          opacity="0.28"
        />
        <path
          d="M206 112 232 132 232 246 206 242Z"
          fill="#a9743f"
          opacity="0.12"
        />
      </g>

      {/* basket wires */}
      <g
        stroke="url(#banner-wire)"
        strokeWidth="3.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M80 130 116 244" />
        <path d="M111 128 140 242" />
        <path d="M142 126 163 240" />
        <path d="M174 123 187 238" />
        <path d="M205 121 211 236" />
        <path d="M236 119 235 234" />
        <path d="M267 116 258 232" />
        <path d="M299 114 282 230" />
        <path d="M330 112 306 228" />

        <path d="M87 153 325 135" />
        <path d="M94 176 320 158" />
        <path d="M102 198 316 182" />
        <path d="M109 221 311 205" />
      </g>

      {/* basket rim */}
      <path
        d="M80 130 330 112"
        stroke="#7f8b90"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M84 124 328 106"
        stroke="#c8d0d4"
        strokeWidth="2.5"
        strokeLinecap="round"
        aria-hidden="true"
      />
      <path
        d="M116 244 306 228"
        stroke="#7f8b90"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M80 130 116 244"
        stroke="#8c979c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M330 112 306 228"
        stroke="#8c979c"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* legs */}
      <g
        stroke="#8c979c"
        strokeWidth="6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M126 246 120 276" />
        <path d="M170 242 167 278" />
        <path d="M292 231 299 258" />
        <path d="M262 235 264 262" />
      </g>

      {/* wheels */}
      <g aria-hidden="true">
        <circle cx="168" cy="290" r="13" fill="#232b2e" />
        <circle cx="168" cy="290" r="5" fill="#8c979c" />
        <circle cx="262" cy="272" r="11" fill="#232b2e" />
        <circle cx="262" cy="272" r="4.5" fill="#8c979c" />
        <circle cx="118" cy="288" r="13" fill="#2b3437" />
        <circle cx="118" cy="288" r="5" fill="#a3adb2" />
        <circle cx="300" cy="268" r="11" fill="#2b3437" />
        <circle cx="300" cy="268" r="4.5" fill="#a3adb2" />
      </g>
    </svg>
  );
}

function Banner() {
  return (
    <section
      aria-labelledby="banner-heading"
      className="relative isolate w-full overflow-hidden bg-[#f5fbf8]"
    >
      {/* decorative background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 300"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      >
        <path
          d="M620 300c20-40-20-80 80-124 90-40 120-66 180-104 60-38 110-52 180-38 70 14 100 50 170 44 70-6 100-56 170-52 30 2 40 18 40 34v240Z"
          fill="#cdeee0"
        />
        <path
          d="M1000 168c40-40 96-60 152-54 40 4 62 30 42 52-38 40-116 50-158 30-26-12-48-16-36-28Z"
          fill="#e3f7ee"
          opacity="0.75"
        />
        <path
          d="M760 262c42-24 96-28 140-10 30 12 22 34-10 42-56 14-120 8-146-6-14-8-10-14 16-26Z"
          fill="#e3f7ee"
          opacity="0.6"
        />
        <circle cx="1292" cy="150" r="26" fill="#e9f9f2" />
        <circle cx="968" cy="246" r="14" fill="#e9f9f2" opacity="0.9" />
      </svg>

      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-4 md:py-8 lg:py-10">
        <div className="max-w-[560px]">
          <h1
            id="banner-heading"
            className="text-4xl leading-[1.05] font-bold tracking-[-0.035em] text-ink sm:text-5xl lg:text-[52px]"
          >
            Bechedaw<span className="text-brand">.com</span>
          </h1>

          <p className="mt-3 text-lg font-bold tracking-[-0.01em] text-ink sm:text-xl">
            Buy Smart. Sell Easy. Live Better.
          </p>

          <p className="mt-2.5 max-w-[300px] text-sm leading-6 text-slate-600 sm:max-w-[270px] sm:text-[15px] sm:leading-7">
            A trusted community marketplace for buying and selling pre-owned
            goods.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              render={<Link href="/listings" />}
              className="h-11 rounded-md bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
            >
              Explore Listings
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              render={<Link href="/sell" />}
              className="h-11 rounded-md border-brand/40 bg-white px-5 text-sm font-semibold text-brand shadow-none hover:border-brand hover:bg-brand-soft hover:text-brand"
            >
              Start Selling
            </Button>
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <CartIllustration className="max-w-[300px] md:max-w-[360px]" />
        </div>
      </div>
    </section>
  );
}

export { Banner };
export default Banner;
