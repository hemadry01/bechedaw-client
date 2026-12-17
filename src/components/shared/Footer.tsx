import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

const CONTACT_ITEMS = [
  {
    label: "info@bechedaw.com",
    href: "mailto:info@bechedaw.com",
    icon: Mail,
  },
  {
    label: "+880 1234 567890",
    href: "tel:+8801234567890",
    icon: Phone,
  },
  {
    label: "Khulna, Bangladesh",
    href: null,
    icon: MapPin,
  },
] as const;

function FooterLogo() {
  return (
    <Link
      href="/"
      aria-label="Bechedaw.com home"
      className="inline-flex items-center gap-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-white/30"
    >
      <svg
        viewBox="0 0 40 44"
        fill="none"
        aria-hidden="true"
        className="h-12 w-11 shrink-0"
      >
        {/* handle */}
        <path
          d="M12.5 14.5v-2a7.5 7.5 0 0 1 15 0v2"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* bag body */}
        <rect x="4" y="12" width="32" height="30" rx="5" fill="#ffffff" />
        {/* rivets */}
        <circle cx="11.4" cy="17.6" r="1.3" fill="#0d412f" fillOpacity="0.25" />
        <circle cx="28.6" cy="17.6" r="1.3" fill="#0d412f" fillOpacity="0.25" />
        {/* feather blade */}
        <path
          d="M27.2 19.4c.9 6.1-3.3 11.8-9.6 13.1-1.2.2-2.4.2-3.6-.1.2-6.4 4.7-11.5 10.9-13.2.8-.2 1.6-.2 2.3.2Z"
          fill="#0d412f"
        />
        {/* feather stem */}
        <path
          d="M12.8 36.4 21.9 26.8"
          stroke="#0d412f"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* small leaf accent */}
        <path
          d="M14.6 36.9c-2.2.1-4.3-1-5.4-2.9 2.2-.3 4.4.8 5.4 2.9Z"
          fill="#0d412f"
        />
      </svg>
      <span className="text-2xl leading-none font-bold tracking-[-0.03em] text-white whitespace-nowrap">
        Bechedaw<span className="text-[#00b071]">.com</span>
      </span>
    </Link>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.29-.04-1.27-.12-2.4-.12-2.38 0-4 1.45-4 4.1v2.32H7.5v3.1h2.8V22h3.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
      <path d="M10 9.2 15.5 12 10 14.8V9.2Z" fill="#ffffff" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6.5 0h3.8v1.64h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21h-4V9Z"
        fill="currentColor"
      />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: FacebookIcon,
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: YouTubeIcon,
  },
  {
    label: "X",
    href: "https://x.com",
    icon: XIcon,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: LinkedInIcon,
  },
] as const;

function Footer() {
  return (
    <footer className="w-full bg-[#0d412f] text-white">
      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_0.75fr_1.15fr_1.05fr_auto] lg:items-center lg:gap-8">
        <div className="sm:col-span-2 lg:col-span-1">
          <FooterLogo />
          <p className="mt-2 text-sm text-white/90">Buy Smart. Sell Easy.</p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-bold text-white">Quick Links</h2>
          <ul className="mt-3 space-y-1.5">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-white/90 transition-colors hover:text-white hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-bold text-white">Contact Info</h2>
          <ul className="mt-3 space-y-2">
            {CONTACT_ITEMS.map((item) => {
              const Icon = item.icon;
              const content = (
                <>
                  <Icon
                    className="size-4 shrink-0 text-white"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </>
              );

              return (
                <li
                  key={item.label}
                  className="flex items-center gap-2.5 text-sm text-white/90"
                >
                  {item.href ? (
                    <a
                      href={item.href}
                      className="inline-flex items-center gap-2.5 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                    >
                      {content}
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2.5">
                      {content}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">Follow Us</h2>
          <div className="mt-3 flex items-center gap-2.5">
            {SOCIAL_LINKS.map((social) => {
              const Icon = social.icon;
              return (
                <Button
                  key={social.label}
                  variant="secondary"
                  size="icon"
                  render={
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                    />
                  }
                  className="size-8 rounded-full border-transparent bg-white text-[#0d412f] shadow-none hover:bg-white/90 hover:text-[#0d412f] focus-visible:ring-white/40"
                >
                  <Icon className="size-4" />
                </Button>
              );
            })}
          </div>
        </div>

        <p className="text-xs leading-5 text-white/80 sm:col-span-2 lg:col-span-1 lg:text-right">
          © 2026 Bechedaw.com. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export { Footer };
export default Footer;
