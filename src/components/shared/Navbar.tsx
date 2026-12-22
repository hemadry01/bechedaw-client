"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MenuIcon,
  Package,
  SearchIcon,
  Settings,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Spinner } from "@/components/ui/spinner";
import { searchListings } from "@/features/listing/client";
import type { Listing } from "@/features/listing/types";
import { signOut, useSession } from "@/lib/auth-client";
import {
  getDashboardPath,
  getRoleLabel,
  getUserRole,
  type UserRole,
} from "@/lib/user-role";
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

/** Account-menu destinations that exist inside each role's dashboard. */
function getAccountLinks(role: UserRole) {
  return {
    orders:
      role === "SELL"
        ? "/dashboard/seller/orders"
        : role === "ADMIN"
          ? "/admin/orders"
          : "/dashboard/orders",
    settings:
      role === "SELL"
        ? "/dashboard/seller/settings"
        : role === "ADMIN"
          ? "/dashboard/admin/settings"
          : "/dashboard/settings",
  };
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

const SUGGESTION_PRICE_FORMAT = new Intl.NumberFormat("en-US");

function formatSuggestionPrice(price: number) {
  return `৳ ${SUGGESTION_PRICE_FORMAT.format(price)}`;
}

const MIN_SEARCH_LENGTH = 2;
const MAX_SUGGESTIONS = 6;
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Navbar search field backed by `GET /api/listings/search` (which proxies the
 * backend `/api/v1/listings/search` endpoint). Shows live suggestions while
 * typing and opens the Browse Listings page with `?q=` on submit.
 */
function SearchForm({
  className,
  onSubmitted,
}: {
  className?: string;
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<Listing[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listboxId = React.useId();

  const keyword = query.trim();
  const showSuggestions = isOpen && keyword.length >= MIN_SEARCH_LENGTH;

  React.useEffect(() => {
    if (keyword.length < MIN_SEARCH_LENGTH) return;

    const controller = new AbortController();
    let cancelled = false;

    const timer = window.setTimeout(() => {
      searchListings(keyword, controller.signal).then((result) => {
        if (cancelled) return;

        setResults(result.listings.slice(0, MAX_SUGGESTIONS));
        setError(result.error ?? null);
        setIsSearching(false);
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [keyword]);

  React.useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  function closeSuggestions() {
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    setActiveIndex(-1);
    setError(null);

    if (value.trim().length < MIN_SEARCH_LENGTH) {
      setResults([]);
      setIsSearching(false);
      setIsOpen(false);
      return;
    }

    setIsSearching(true);
    setIsOpen(true);
  }

  function viewAllResults() {
    const q = query.trim();

    router.push(q ? `/listings?q=${encodeURIComponent(q)}` : "/listings");
    closeSuggestions();
    onSubmitted?.();
  }

  function goToListing(listing: Listing) {
    router.push(`/listings/${listing.id}`);
    closeSuggestions();
    onSubmitted?.();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const active = activeIndex >= 0 ? results[activeIndex] : undefined;

    if (active) {
      goToListing(active);
      return;
    }

    viewAllResults();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      closeSuggestions();
      return;
    }

    if (!showSuggestions || results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        index <= 0 ? results.length - 1 : index - 1
      );
    }
  }

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <form role="search" onSubmit={handleSubmit} className="w-full">
        <InputGroup className="h-10 w-full rounded-lg border-transparent bg-[#f4f5f7] shadow-none transition-[color,box-shadow,border-color] has-[[data-slot=input-group-control]:focus-visible]:border-brand/40 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-brand/15 dark:bg-[#f4f5f7] dark:has-disabled:[&:not(:has([popover]_:disabled))]:bg-[#f4f5f7]">
          <InputGroupInput
            type="text"
            name="q"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (results.length > 0 && keyword.length >= MIN_SEARCH_LENGTH) {
                setIsOpen(true);
              }
            }}
            placeholder="Search products..."
            aria-label="Search products"
            role="combobox"
            aria-expanded={showSuggestions}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              showSuggestions && activeIndex >= 0
                ? `${listboxId}-option-${activeIndex}`
                : undefined
            }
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

      {showSuggestions ? (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-20px_rgba(15,28,45,0.35)]">
          <div
            id={listboxId}
            role="listbox"
            aria-label="Search results"
            className="max-h-[320px] overflow-y-auto p-1.5"
          >
            {isSearching && results.length === 0 ? (
              <p className="flex items-center gap-2 px-2.5 py-3 text-sm text-muted-foreground">
                <Spinner className="size-4" />
                Searching…
              </p>
            ) : error ? (
              <p className="px-2.5 py-3 text-sm text-destructive">{error}</p>
            ) : results.length === 0 ? (
              <p className="px-2.5 py-3 text-sm text-muted-foreground">
                No listings found for “{keyword}”.
              </p>
            ) : (
              results.map((listing, index) => (
                <button
                  key={listing.id}
                  id={`${listboxId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  tabIndex={-1}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => goToListing(listing)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                    index === activeIndex
                      ? "bg-brand-soft text-brand"
                      : "text-ink hover:bg-brand-soft/60"
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {listing.title}
                    </span>
                    {listing.location ? (
                      <span className="block truncate text-xs text-muted-foreground">
                        {listing.location}
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-brand">
                    {formatSuggestionPrice(listing.price)}
                  </span>
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={viewAllResults}
            className="flex w-full items-center justify-between gap-2 border-t border-slate-100 px-4 py-2.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
          >
            View all results for “{keyword}”
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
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

function UserAvatar({
  name,
  image,
  className,
}: {
  name?: string | null;
  image?: string | null;
  className?: string;
}) {
  return (
    <Avatar
      className={cn(
        "size-9 border border-slate-200 bg-brand-soft ring-2 ring-white",
        className
      )}
    >
      {image ? (
        <AvatarImage src={image} alt={name ? `${name}'s profile picture` : "Profile picture"} />
      ) : null}
      <AvatarFallback className="bg-brand-soft text-brand">
        <UserRound className="size-[18px]" aria-hidden="true" />
      </AvatarFallback>
    </Avatar>
  );
}

type MenuUser = {
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
};

const menuItemClass =
  "cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink focus:bg-brand-soft focus:text-brand";

function UserMenu({
  user,
  isSigningOut,
  onSignOut,
}: {
  user: MenuUser;
  isSigningOut: boolean;
  onSignOut: () => void;
}) {
  const role = getUserRole(user.role);
  const isSeller = role === "SELL";
  const dashboardHref = getDashboardPath(role);
  const { orders: ordersHref, settings: settingsHref } = getAccountLinks(role);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={`Open account menu for ${user.name}`}
            className="group inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-2.5 pl-1 shadow-[0_1px_2px_rgba(15,28,45,0.04)] transition-colors outline-none hover:border-brand/40 hover:bg-brand-soft focus-visible:ring-3 focus-visible:ring-brand/25 data-[popup-open]:border-brand/50 data-[popup-open]:bg-brand-soft"
          >
            <UserAvatar
              name={user.name}
              image={user.image}
              className="size-8 ring-0"
            />
            <span className="hidden max-w-[120px] truncate text-sm font-semibold text-ink lg:inline">
              {user.name}
            </span>
            <ChevronDown
              className="size-4 text-slate-500 transition-transform group-data-[popup-open]:rotate-180"
              aria-hidden="true"
            />
          </button>
        }
      />
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 min-w-64 rounded-xl border border-slate-200/80 bg-white p-1.5 text-ink shadow-[0_18px_50px_-20px_rgba(15,28,45,0.35)] ring-0"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-1.5 font-normal text-ink">
            <div className="flex items-start gap-3">
              <UserAvatar
                name={user.name}
                image={user.image}
                className="size-10 ring-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
                <span className="mt-1.5 inline-flex items-center rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                  {getRoleLabel(role)}
                </span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-slate-100" />

        <DropdownMenuGroup>
          <DropdownMenuItem
            render={<Link href={dashboardHref} />}
            className={menuItemClass}
          >
            <LayoutDashboard
              className="size-4 text-brand"
              aria-hidden="true"
            />
            Dashboard
          </DropdownMenuItem>
          {isSeller && (
            <DropdownMenuItem
              render={<Link href="/dashboard/seller/listings" />}
              className={menuItemClass}
            >
              <Store className="size-4 text-brand" aria-hidden="true" />
              My Listings
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            render={<Link href={ordersHref} />}
            className={menuItemClass}
          >
            <Package className="size-4 text-brand" aria-hidden="true" />
            My Orders
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href={settingsHref} />}
            className={menuItemClass}
          >
            <Settings className="size-4 text-brand" aria-hidden="true" />
            Profile Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-slate-100" />

        <DropdownMenuItem
          variant="destructive"
          disabled={isSigningOut}
          onClick={onSignOut}
          className="cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium"
        >
          <LogOut className="size-4" aria-hidden="true" />
          {isSigningOut ? "Logging out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileAccountLink({
  href,
  label,
  icon: Icon,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-ink transition-colors outline-none hover:bg-brand-soft hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25"
    >
      <Icon className="size-4 text-brand" aria-hidden="true" />
      {label}
    </Link>
  );
}

function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = getUserRole(user?.role);
  const accountLinks = getAccountLinks(role);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setMobileOpen(false);
      setIsSigningOut(false);
      router.push("/");
      router.refresh();
    }
  }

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
            {isPending ? (
              <div
                className="flex items-center gap-2"
                aria-hidden="true"
              >
                <div className="size-9 animate-pulse rounded-full bg-slate-100" />
                <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
              </div>
            ) : user ? (
              <UserMenu
                user={user}
                isSigningOut={isSigningOut}
                onSignOut={() => void handleSignOut()}
              />
            ) : (
              <>
                <Link href="/sign-in" className={loginLinkClass}>
                  Login
                </Link>
                <Link href="/sign-up" className={registerLinkClass}>
                  Sign Up
                </Link>
              </>
            )}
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
                  {isPending ? null : user ? (
                    <>
                      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                        <UserAvatar
                          name={user.name}
                          image={user.image}
                          className="size-10"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                          {getRoleLabel(user.role)}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <MobileAccountLink
                          href={getDashboardPath(user.role)}
                          label="Dashboard"
                          icon={LayoutDashboard}
                          onNavigate={() => setMobileOpen(false)}
                        />
                        {role === "SELL" && (
                          <MobileAccountLink
                            href="/dashboard/seller/listings"
                            label="My Listings"
                            icon={Store}
                            onNavigate={() => setMobileOpen(false)}
                          />
                        )}
                        <MobileAccountLink
                          href={accountLinks.orders}
                          label="My Orders"
                          icon={Package}
                          onNavigate={() => setMobileOpen(false)}
                        />
                        <MobileAccountLink
                          href={accountLinks.settings}
                          label="Profile Settings"
                          icon={Settings}
                          onNavigate={() => setMobileOpen(false)}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void handleSignOut()}
                        disabled={isSigningOut}
                        className={cn(
                          loginLinkClass,
                          "h-11 w-full justify-start gap-3 px-3 text-base"
                        )}
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        {isSigningOut ? "Logging out..." : "Logout"}
                      </Button>
                    </>
                  ) : (
                    <>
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
                        Sign Up
                      </Link>
                    </>
                  )}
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
