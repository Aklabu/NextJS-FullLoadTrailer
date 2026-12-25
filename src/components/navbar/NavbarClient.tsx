'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NotificationBell } from '@/features/notifications';
import {
  publicNavItems,
  authedNavItems,
  profileDropdownItems,
  getMarketplaceHref,
} from '@/lib/navConfig';
import type { AuthUser } from '@/lib/types/auth';
import { logout } from '@/features/auth/api/authApi';
import { getRefreshToken, clearTokens } from '@/lib/api/tokens';
import { roleLabel } from '@/lib/roles';
import { getUnreadCount } from '@/features/messaging/api/messagingAPI';

// Unread direct-message count for the "Messages" link. Refreshes every 20s, when the page
// changes (e.g. after reading a chat) and when the tab regains focus. Plans without private
// messaging get an error from the API, which simply shows no number.
function useUnreadMessages(enabled: boolean): number {
  const pathname = usePathname();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = () => {
      getUnreadCount()
        .then((n) => { if (!cancelled) setCount(n); })
        .catch(() => { if (!cancelled) setCount(0); });
    };
    load();
    const timer = setInterval(load, 20000);
    window.addEventListener('focus', load);
    return () => { cancelled = true; clearInterval(timer); window.removeEventListener('focus', load); };
  }, [enabled, pathname]);
  return enabled ? count : 0;
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      className="ml-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 align-middle text-[10px] font-bold leading-none text-white"
      style={{ background: '#fc3f07' }}
      aria-label={`${count} unread`}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

interface NavbarClientProps {
  user: AuthUser | null;
  notificationCount: number;
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  // Strip query string from href before comparing to pathname
  const hrefPath = href.split('?')[0];
  const isActive = pathname === hrefPath || pathname.startsWith(hrefPath + '/');

  return (
    <Link
      href={href}
      className={`relative px-1 py-0.5 text-sm font-medium transition-colors
        after:absolute after:bottom-0 after:left-0 after:h-0.5 after:rounded-full
        after:bg-[#ff3d03] after:transition-all
        ${isActive ? 'text-white after:w-full' : 'after:w-0 hover:after:w-full'}`}
      style={{ color: isActive ? '#ffffff' : 'rgba(255,255,255,0.85)' }}
    >
      {children}
    </Link>
  );
}

import Image from 'next/image';

function Logo({ isLoggedIn }: { isLoggedIn: boolean }) {
  const href = isLoggedIn ? '/dashboard' : '/';
  const ariaLabel = isLoggedIn ? 'Go to dashboard' : 'FullTrailerLoad home';
  
  return (
    <Link href={href} className="flex items-center gap-2.5 shrink-0" aria-label={ariaLabel}>
      <Image
        src="/images/logo-icon.png"
        alt=""
        width={36}
        height={36}
        className="rounded-lg"
        aria-hidden="true"
      />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-extrabold tracking-tight" style={{ fontFamily: 'system-ui, sans-serif' }}>
          <span style={{ color: '#ffffff' }}>FullTrailerLoad</span><span style={{ color: '#ff3d03' }}>.com</span>
        </span>
        <span className="text-[7px] sm:text-[9px] font-semibold tracking-widest mt-0.5" style={{ color: 'rgba(255,255,255,0.4)', letterSpacing: '0.15em' }}>
          LOADS • BIDS • MOVING • TRANSPORTATION
        </span>
      </span>
    </Link>
  );
}


function ProfileDropdown({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-medium transition-colors hover:bg-white/10"
        style={{ color: 'rgba(255,255,255,0.95)' }}
      >
        <span
          className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
          style={{ background: '#ff3d03', color: '#1A1953' }}
          aria-hidden="true"
        >
          {user.companyName.slice(0, 2).toUpperCase()}
        </span>
        <span className="hidden sm:block max-w-[120px] truncate">{user.companyName}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          style={{ color: 'rgba(255,255,255,0.5)' }}
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white shadow-[0_16px_40px_rgba(7,25,36,0.16)]"
        >
          {/* Who is signed in */}
          <div className="border-b border-[#efe6db] bg-[#fdf6ee] px-4 py-4">
            <span className="mb-2.5 inline-flex items-center rounded-full border border-[#f0c896] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#d93506]">
              {roleLabel(user.role)}
            </span>
            <p className="truncate pl-[11px] text-[15px] font-semibold text-neutral-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }} title={user.companyName}>
              {user.companyName}
            </p>
            <p className="mt-0.5 truncate pl-[11px] text-xs text-neutral-500" title={user.email}>{user.email}</p>
          </div>

          <div className="p-1.5">
            {profileDropdownItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-[#fff4ec] hover:text-[#d93506]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f6f1ea] text-neutral-500 transition-colors group-hover:bg-white group-hover:text-[#fc3f07]" aria-hidden="true">
                  {item.href === '/profile' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.1a7.5 7.5 0 0115 0A17.9 17.9 0 0112 21.75c-2.68 0-5.22-.58-7.5-1.65z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.5a.56.56 0 011.04 0l2.13 5.11a.56.56 0 00.48.35l5.52.44c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 00-.18.56l1.28 5.38a.56.56 0 01-.84.61l-4.72-2.88a.56.56 0 00-.59 0l-4.72 2.88a.56.56 0 01-.84-.61l1.28-5.38a.56.56 0 00-.18-.56l-4.2-3.6a.56.56 0 01.32-.99l5.52-.44a.56.56 0 00.48-.35L11.48 3.5z" />
                    </svg>
                  )}
                </span>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-[#efe6db] p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => { setOpen(false); onLogout(); }}
              className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500 transition-colors group-hover:bg-white" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                </svg>
              </span>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MobileMenu({
  user,
  open,
  onClose,
  onLogout,
  unreadMessages,
}: {
  user: AuthUser | null;
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
  unreadMessages: number;
}) {
  const navItems = user ? authedNavItems : publicNavItems;

  if (!open) return null;

  return (
    <div className="md:hidden px-4 pt-3 pb-4 space-y-1" style={{ background: '#1B211A', borderTop: '1px solid rgba(255,203,86,0.2)' }}>
      {navItems.map((item) => {
        const href = user && item.label === 'Marketplace' ? getMarketplaceHref(user.role) : item.href;
        return (
          <Link
            key={item.href}
            href={href}
            onClick={onClose}
            className="block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10"
            style={{ color: 'rgba(255,255,255,0.9)' }}
          >
            {item.label}
            {item.label === 'Messages' && <CountBadge count={unreadMessages} />}
          </Link>
        );
      })}

      <div className="pt-2 mt-2 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        {user ? (
          <>
            {profileDropdownItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="block rounded-md px-3 py-2 text-sm transition-colors hover:bg-white/10"
                style={{ color: 'rgba(255,255,255,0.9)' }}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => { onClose(); onLogout(); }}
              className="block w-full text-left rounded-md px-3 py-2 text-sm text-red-400 hover:bg-white/10 transition-colors"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              href="/auth/login"
              onClick={onClose}
              className="block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10"
              style={{ color: 'rgba(255,255,255,0.8)' }}
            >
              Login
            </Link>
            <Link
              href="/auth/signup"
              onClick={onClose}
              className="block rounded-md px-3 py-2 text-sm font-medium text-center rounded-lg transition-opacity hover:opacity-90"
                style={{ background: '#ff3d03', color: '#1A1953' }}
              >
                Sign Up
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function NavbarClient({ user, notificationCount }: NavbarClientProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const unreadMessages = useUnreadMessages(!!user);
  const pathname = usePathname();
  // The FTL Assist hero runs straight under the navbar, so drop the orange divider there
  const hideDivider = pathname === '/ftl-assist';

  async function handleLogout() {
    const refresh = getRefreshToken();
    if (refresh) await logout(refresh);
    clearTokens();
    window.location.href = '/';
  }

  return (
    <header className="sticky top-0 z-40 w-full" style={{ background: '#1B211A', borderBottom: hideDivider ? 'none' : '2px solid #ff3d03' }}>
      <div className="site-container flex h-14 items-center justify-between">

        <Logo isLoggedIn={!!user} />

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          {user
            ? authedNavItems.map((item) => {
                const href = item.label === 'Marketplace' ? getMarketplaceHref(user.role) : item.href;
                return (
                  <NavLink key={item.href} href={href}>
                    {item.label}
                    {item.label === 'Messages' && <CountBadge count={unreadMessages} />}
                  </NavLink>
                );
              })
            : publicNavItems.map((item) => (
                <NavLink key={item.href} href={item.href}>{item.label}</NavLink>
              ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <NotificationBell />
              <ProfileDropdown user={user} onLogout={handleLogout} />
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="hidden sm:inline-flex items-center px-3 py-1.5 text-sm font-medium transition-colors hover:text-white"
                style={{ color: 'rgba(255,255,255,0.9)' }}
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                className="hidden sm:inline-flex items-center px-4 py-1.5 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                style={{ background: '#ff3d03', color: '#1A1953' }}
              >
                Sign Up
              </Link>
            </>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-1.5 rounded-md transition-colors hover:bg-white/10"
            style={{ color: 'rgba(255,255,255,0.9)' }}
          >
            {mobileOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <MobileMenu
        user={user}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
        unreadMessages={unreadMessages}
      />
    </header>
  );
}
