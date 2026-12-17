"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MenuIcon, SearchIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Logo({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Bechedaw.com home"
      className={cn(
        "flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
        className
      )}
    >
      <svg
        viewBox="0 0 40 44"
        fill="none"
        aria-hidden="true"
        className="h-10 w-9 shrink-0 text-brand"
      >
        {/* handle */}
        <path
          d="M12.5 14.5v-2a7.5 7.5 0 0 1 15 0v2"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* bag body */}
        <rect x="4" y="12" width="32" height="30" rx="5" fill="currentColor" />
        {/* rivets */}
        <circle cx="11.4" cy="17.6" r="1.3" fill="#fff" fillOpacity="0.55" />
        <circle cx="28.6" cy="17.6" r="1.3" fill="#fff" fillOpacity="0.55" />
        {/* feather blade */}
        <path
          d="M27.2 19.4c.9 6.1-3.3 11.8-9.6 13.1-1.2.2-2.4.2-3.6-.1.2-6.4 4.7-11.5 10.9-13.2.8-.2 1.6-.2 2.3.2Z"
          fill="#fff"
        />
        {/* feather stem */}
        <path
          d="M12.8 36.4 21.9 26.8"
          stroke="#fff"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* small leaf accent */}
        <path
          d="M14.6 36.9c-2.2.1-4.3-1-5.4-2.9 2.2-.3 4.4.8 5.4 2.9Z"
          fill="#fff"
        />
      </svg>
      <span className="text-[24px] leading-none font-bold tracking-[-0.03em] text-ink whitespace-nowrap">
        Bechedaw<span className="text-brand">.com</span>
      </span>
    </Link>
  );
}

function SearchForm({
  className,
  onSubmitted,
}: {
  className?: string;
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/listings?q=${encodeURIComponent(q)}` : "/listings");
    onSubmitted?.();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("w-full", className)}
    >
      <InputGroup className="h-10 w-full rounded-lg border-transparent bg-[#f4f5f7] shadow-none transition-[color,box-shadow,border-color] has-[[data-slot=input-group-control]:focus-visible]:border-brand/40 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-brand/15 dark:bg-[#f4f5f7] dark:has-disabled:[&:not(:has([popover]_:disabled))]:bg-[#f4f5f7]">
        <InputGroupInput
          type="text"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products..."
          aria-label="Search products"
          className="h-full pr-1 pl-4 text-sm text-ink placeholder:text-slate-400 md:text-sm dark:bg-transparent"
        />
        <InputGroupAddon align="inline-end" className="pr-1.5">
          <InputGroupButton
            type="submit"
            size="icon-sm"
            aria-label="Search"
            className="text-ink hover:bg-black/5 hover:text-brand"
          >
            <SearchIcon className="size-[18px]" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}

function NavLink({
  href,
  label,
  active,
  className,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/25",
        active
          ? "bg-brand text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
          : "text-ink hover:bg-brand-soft hover:text-brand",
        className
      )}
    >
      {label}
    </Link>
  );
}

const loginButtonClass =
  "h-9 rounded-lg border-brand/50 bg-white px-4 text-sm font-semibold text-brand shadow-none hover:border-brand hover:bg-brand-soft hover:text-brand";

const registerButtonClass =
  "h-9 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark";

const loginLinkClass = cn(buttonVariants({ variant: "outline" }), loginButtonClass);
const registerLinkClass = cn(buttonVariants({ variant: "default" }), registerButtonClass);

function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 shadow-[0_1px_2px_0_rgba(15,28,45,0.04)] backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 lg:gap-6">
          <Logo onClick={() => setMobileOpen(false)} />

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                active={isActivePath(pathname, link.href)}
              />
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <SearchForm className="hidden w-[250px] xl:block" />

          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/sign-in" className={loginLinkClass}>
              Login
            </Link>
            <Link href="/sign-up" className={registerLinkClass}>
              Register
            </Link>
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="size-9 rounded-lg text-ink hover:bg-brand-soft hover:text-brand lg:hidden"
                />
              }
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="gap-0 p-0 data-[side=right]:w-[88%] sm:max-w-sm"
            >
              <SheetHeader className="border-b border-slate-200/80 px-5 py-4">
                <SheetTitle>
                  <Logo onClick={() => setMobileOpen(false)} />
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
                <SearchForm onSubmitted={() => setMobileOpen(false)} />

                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col gap-1"
                >
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                      active={isActivePath(pathname, link.href)}
                      onNavigate={() => setMobileOpen(false)}
                      className="h-11 w-full justify-start px-4 text-base"
                    />
                  ))}
                </nav>

                <div className="mt-auto flex flex-col gap-2 border-t border-slate-200/80 pt-5">
                  <Link
                    href="/sign-in"
                    onClick={() => setMobileOpen(false)}
                    className={cn(loginLinkClass, "h-11 w-full text-base")}
                  >
                    Login
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setMobileOpen(false)}
                    className={cn(registerLinkClass, "h-11 w-full text-base")}
                  >
                    Register
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function NavbarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 z-50 h-16 w-full border-b border-slate-200/80 bg-white"
    />
  );
}

export { Navbar, NavbarSkeleton };
export default Navbar;
