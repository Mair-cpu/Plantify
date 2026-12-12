import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import {
  ArrowRight,
  Home,
  Leaf,
  Mail,
  Menu,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Store,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/useAuth';
import { useCart } from '../../features/cart/useCart';

export type NavbarProps = Record<string, never>;

function navLinkClassName({ isActive }: { isActive: boolean }): string {
  return [
    'inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium',
    'transition-colors duration-200 whitespace-nowrap',
    isActive
      ? 'border border-border-default bg-bg-surface/90 text-accent-primary font-semibold shadow-xs'
      : 'border border-transparent text-text-primary hover:bg-bg-surface/65 hover:text-accent-hover',
  ].join(' ');
}

/**
 * Glassmorphic site header with Home, Shop, Plant Doctor, Privacy, Contact Us,
 * persistent guest Cart drawer trigger, and a prominent top CTA button.
 */
export function Navbar() {
  const { isAdmin } = useAuth();
  const { itemCount: cartCount, openCart } = useCart();
  const { pathname } = useLocation();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const menuOpen = openForPath === pathname;
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuId = useId();

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenForPath(null);
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="glass-nav sticky top-0 z-40 w-full">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-bg-surface"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex w-full max-w-[1480px] items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-full px-2 py-1 text-text-primary transition-colors duration-200 hover:text-accent-hover"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-primary text-bg-surface shadow-xs">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">
            Plantify
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2">
          <ul className="hidden lg:flex lg:items-center lg:gap-1">
            <li>
              <NavLink to="/" end className={navLinkClassName}>
                <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/store" className={navLinkClassName}>
                <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Shop</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/detect" className={navLinkClassName}>
                <Stethoscope className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Plant Doctor</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/privacy" className={navLinkClassName}>
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Privacy</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact" className={navLinkClassName}>
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Contact Us</span>
              </NavLink>
            </li>
            {isAdmin ? (
              <li>
                <NavLink to="/admin" className={navLinkClassName}>
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Admin</span>
                </NavLink>
              </li>
            ) : null}
          </ul>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart (${cartCount} items)`}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-border-default bg-bg-surface/80 px-3.5 py-2 text-sm font-semibold text-text-primary backdrop-blur-md transition-colors duration-200 hover:border-accent-hover hover:bg-bg-surface cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-accent-primary px-1.5 py-0.5 text-xs font-bold text-bg-surface">
              {cartCount}
            </span>
          </button>

          <Link
            to="/store"
            className="hidden sm:inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-accent-primary px-4 py-2 text-sm font-semibold text-bg-surface shadow-xs transition-colors duration-200 hover:bg-accent-hover"
          >
            <span>Shop Now</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={mobileMenuId}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-border-default bg-bg-surface/85 text-text-primary backdrop-blur-md transition-colors duration-200 hover:border-accent-hover hover:bg-bg-surface lg:hidden cursor-pointer"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>

      {menuOpen ? (
        <div
          id={mobileMenuId}
          className="glass-panel border-t border-border-default px-4 py-3.5 lg:hidden"
        >
          <ul className="flex flex-col gap-1.5">
            <li>
              <NavLink
                to="/"
                end
                onClick={() => setOpenForPath(null)}
                className={({ isActive }) => `${navLinkClassName({ isActive })} w-full`}
              >
                <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/store"
                onClick={() => setOpenForPath(null)}
                className={({ isActive }) => `${navLinkClassName({ isActive })} w-full`}
              >
                <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Shop</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/detect"
                onClick={() => setOpenForPath(null)}
                className={({ isActive }) => `${navLinkClassName({ isActive })} w-full`}
              >
                <Stethoscope className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Plant Doctor</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/privacy"
                onClick={() => setOpenForPath(null)}
                className={({ isActive }) => `${navLinkClassName({ isActive })} w-full`}
              >
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Privacy</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/contact"
                onClick={() => setOpenForPath(null)}
                className={({ isActive }) => `${navLinkClassName({ isActive })} w-full`}
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Contact Us</span>
              </NavLink>
            </li>
            {isAdmin ? (
              <li>
                <NavLink
                  to="/admin"
                  onClick={() => setOpenForPath(null)}
                  className={({ isActive }) => `${navLinkClassName({ isActive })} w-full`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Admin Workspace</span>
                </NavLink>
              </li>
            ) : null}
            <li className="pt-2">
              <Link
                to="/store"
                onClick={() => setOpenForPath(null)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-accent-primary px-5 py-2.5 text-sm font-semibold text-bg-surface transition-colors duration-200 hover:bg-accent-hover"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>
      ) : null}
    </header>
  );
}
