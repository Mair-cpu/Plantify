import { Link } from 'react-router';
import { Leaf, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../features/auth/useAuth';

/**
 * Site footer with store navigation, Plant Doctor scope note, and a dedicated subtle Admin Login entry.
 */
export function Footer() {
  const { user, isAdmin } = useAuth();

  return (
    <footer className="mt-auto border-t border-border-default bg-bg-surface/90 backdrop-blur-md">
      <div className="mx-auto w-full max-w-[1480px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-2">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full text-text-primary transition-colors duration-200 hover:text-accent-hover"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-primary text-bg-surface">
                <Leaf className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-semibold">Plantify</span>
            </Link>
            <p className="text-sm text-text-muted">
              Healthy plants and practical remedies for home gardeners. Instant guest checkout with Cash on Delivery on all orders.
            </p>
            <p className="text-xs text-text-muted">
              Plant Doctor checks leaves for powdery mildew and rust only. It cannot identify other diseases or plant species.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm font-medium"
          >
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center text-text-primary transition-colors duration-200 hover:text-accent-hover"
            >
              Home
            </Link>
            <Link
              to="/store"
              className="inline-flex min-h-[40px] items-center text-text-primary transition-colors duration-200 hover:text-accent-hover"
            >
              Shop Plants
            </Link>
            <Link
              to="/detect"
              className="inline-flex min-h-[40px] items-center text-text-primary transition-colors duration-200 hover:text-accent-hover"
            >
              Plant Doctor
            </Link>
            <Link
              to="/privacy"
              className="inline-flex min-h-[40px] items-center text-text-primary transition-colors duration-200 hover:text-accent-hover"
            >
              Privacy Policy
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[40px] items-center text-text-primary transition-colors duration-200 hover:text-accent-hover"
            >
              Contact Us
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-default/70 pt-4 text-xs text-text-muted">
          <p>
            © {new Date().getFullYear()} Plantify Botanical Sanctuary. All rights reserved.
          </p>

          <Link
            to="/admin"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-border-default bg-bg-base/75 px-3.5 py-1.5 text-xs font-semibold text-text-muted transition-colors duration-200 hover:border-accent-hover hover:bg-bg-surface hover:text-accent-primary"
          >
            {user && isAdmin ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent-primary" aria-hidden="true" />
                <span>Admin Login (Active)</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Admin Login</span>
              </>
            )}
          </Link>
        </div>
      </div>
    </footer>
  );
}
