'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, LayoutDashboard, LogOut, Menu, Phone, Plus, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useAuth } from '@/lib/auth-context';
import { mainNav, siteConfig } from '@/lib/site-config';
import { servicePath, services } from '@/lib/services';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';

function useIsActive() {
  const pathname = usePathname() ?? '/';
  return (path: string) => (path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`));
}

const navLinkClass = (active: boolean) =>
  cn(
    'relative inline-flex h-10 items-center px-3 font-display text-[0.8125rem] font-bold uppercase tracking-[0.08em] [font-stretch:112%] transition-colors',
    'after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors',
    active ? 'text-azure after:bg-azure' : 'text-palace hover:text-azure after:bg-transparent'
  );

/** Services dropdown for desktop (F3.3). */
function ServicesMenu({ active }: { active: boolean }) {
  return (
    <NavigationMenu viewport={false}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger
            className={cn(
              navLinkClass(active),
              'bg-transparent hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent data-[state=open]:text-azure'
            )}
          >
            Services
          </NavigationMenuTrigger>
          <NavigationMenuContent className="!left-1/2 !-translate-x-1/2 !mt-3 !rounded-xl !border-ink-200 !shadow-card-hover">
            <div className="w-[min(40rem,calc(100vw-2rem))] p-3">
              <ul className="grid gap-1 sm:grid-cols-2">
                {services.map((service) => {
                  const Icon = service.icon;
                  return (
                    <li key={service.slug}>
                      <NavigationMenuLink asChild>
                        <Link
                          href={servicePath(service)}
                          className="flex flex-row items-start gap-3 rounded-lg p-3 transition-colors hover:bg-ink-50 focus:bg-ink-50"
                        >
                          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-azure/8 text-azure">
                            <Icon className="size-[1.125rem]" aria-hidden />
                          </span>
                          <span className="flex flex-col gap-0.5">
                            <span className="text-sm font-semibold text-palace">{service.shortName}</span>
                            <span className="text-[0.8125rem] leading-snug text-ink-600">{service.tagline}</span>
                          </span>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-50 px-4 py-3">
                <NavigationMenuLink asChild>
                  <Link href="/services" className="inline-flex flex-row items-center gap-1.5 p-0 text-sm font-semibold text-azure hover:underline hover:bg-transparent">
                    View all services <ArrowRight className="size-4 text-azure" aria-hidden />
                  </Link>
                </NavigationMenuLink>
                <span className="text-[0.8125rem] text-ink-600">
                  Not sure what you need?{' '}
                  <a href={siteConfig.phone.href} className="font-semibold text-palace hover:text-azure">
                    Call {siteConfig.phone.display}
                  </a>
                </span>
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

/** Shown only to a signed-in admin (F3.2). */
function AdminMenu({ email, onLogout }: { email?: string | null; onLogout: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Admin menu">
          <Shield aria-hidden />
          <span className="hidden sm:inline">Admin</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <p className="text-sm font-semibold">{email?.split('@')[0]}</p>
          <p className="text-xs font-normal text-ink-600">Administrator</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/admin/dashboard">
            <LayoutDashboard aria-hidden /> Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/admin/projects/new">
            <Plus aria-hidden /> Add project
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>
          <LogOut aria-hidden /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Full-height mobile menu with collapsible services and sticky contact actions (F3.4). */
function MobileMenu({ isAdmin, onLogout }: { isAdmin: boolean; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = useIsActive();
  const close = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const rowClass = (active: boolean) =>
    cn(
      'flex min-h-14 items-center justify-between border-b border-ink-200 text-lg font-semibold',
      active ? 'text-azure' : 'text-palace'
    );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-6" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 border-l-0 p-0 sm:max-w-md">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation and contact options</SheetDescription>

        <div className="flex h-[var(--header-height)] shrink-0 items-center border-b border-ink-200 px-5">
          <Logo onClick={close} />
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5">
          <Accordion type="single" collapsible defaultValue={isActive('/services') ? 'services' : undefined}>
            <AccordionItem value="services" className="border-ink-200">
              <AccordionTrigger
                className={cn(
                  'min-h-14 items-center py-0 font-sans text-lg font-semibold hover:no-underline',
                  isActive('/services') ? 'text-azure' : 'text-palace'
                )}
              >
                Services
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <ul className="grid gap-0.5">
                  <li>
                    <Link
                      href="/services"
                      onClick={close}
                      className="flex min-h-11 items-center rounded-md px-3 font-semibold text-azure hover:bg-ink-50"
                    >
                      All services
                    </Link>
                  </li>
                  {services.map((service) => {
                    const Icon = service.icon;
                    const active = isActive(servicePath(service));
                    return (
                      <li key={service.slug}>
                        <Link
                          href={servicePath(service)}
                          onClick={close}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex min-h-11 items-center gap-3 rounded-md px-3 text-base hover:bg-ink-50',
                            active ? 'bg-ink-50 font-semibold text-azure' : 'text-palace'
                          )}
                        >
                          <Icon className="size-4 text-matisse" aria-hidden />
                          {service.shortName}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {mainNav.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              onClick={close}
              aria-current={isActive(item.path) ? 'page' : undefined}
              className={rowClass(isActive(item.path))}
            >
              {item.name}
            </Link>
          ))}

          {isAdmin && (
            <div className="py-5">
              <p className="eyebrow mb-2 text-ink-600">Admin</p>
              <Link href="/admin/dashboard" onClick={close} className="flex min-h-11 items-center gap-3 text-palace">
                <LayoutDashboard className="size-4" aria-hidden /> Dashboard
              </Link>
              <Link href="/admin/projects/new" onClick={close} className="flex min-h-11 items-center gap-3 text-palace">
                <Plus className="size-4" aria-hidden /> Add project
              </Link>
              <button
                type="button"
                onClick={() => {
                  close();
                  onLogout();
                }}
                className="flex min-h-11 items-center gap-3 text-palace"
              >
                <LogOut className="size-4" aria-hidden /> Sign out
              </button>
            </div>
          )}
        </nav>

        <div className="shrink-0 space-y-3 border-t border-ink-200 bg-ink-50 p-5">
          <Button asChild size="xl" className="w-full">
            <Link href="/contact" onClick={close}>
              Get a Free Estimate <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="xl" variant="outline" className="w-full">
            <a href={siteConfig.phone.href}>
              <Phone /> Call {siteConfig.phone.display}
            </a>
          </Button>
          <p className="text-center text-sm text-ink-600">{siteConfig.hours.display}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/**
 * Site header (F3.1): sticky, in normal page flow so pages need no top offset (F3.6).
 * Customers always see the services, the phone number and the estimate button.
 */
export default function Header() {
  const router = useRouter();
  const isActive = useIsActive();
  const { user, isAdmin, logout } = useAuth();
  const headerRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  // Solid bar that slides away while scrolling down and returns on scroll up.
  // It stays put while a menu inside it is open or focused (keyboard users).
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const header = headerRef.current;
      const busy = header?.matches(':focus-within') || header?.querySelector('[data-state="open"]');
      if (y < 120 || busy) setHidden(false);
      else if (y > lastY + 6) setHidden(true);
      else if (y < lastY - 6) setHidden(false);
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const showAdmin = Boolean(user && isAdmin);

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-50 h-[var(--header-height)] border-b border-ink-200 bg-cream transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
        hidden && '-translate-y-full'
      )}
    >
      <div className="container-site flex h-full items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <ServicesMenu active={isActive('/services')} />
          {mainNav.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              aria-current={isActive(item.path) ? 'page' : undefined}
              className={navLinkClass(isActive(item.path))}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={siteConfig.phone.href}
            className="hidden items-center gap-2 rounded-md px-2 text-[0.9375rem] font-semibold text-palace hover:text-azure xl:inline-flex"
          >
            <Phone className="size-4 text-matisse" aria-hidden />
            {siteConfig.phone.display}
          </a>
          <Button asChild variant="ghost" size="icon" className="xl:hidden">
            <a href={siteConfig.phone.href} aria-label={`Call ${siteConfig.phone.display}`}>
              <Phone className="size-5" aria-hidden />
            </a>
          </Button>
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/contact">Free Estimate</Link>
          </Button>
          {showAdmin && <AdminMenu email={user?.email} onLogout={handleLogout} />}
          <MobileMenu isAdmin={showAdmin} onLogout={handleLogout} />
        </div>
      </div>
    </header>
  );
}

