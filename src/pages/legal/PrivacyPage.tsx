import { Link } from 'react-router';
import { Eye, HardDrive, Lock, ShieldCheck, Stethoscope, Truck } from 'lucide-react';
import { Badge } from '../../components/ui';
import { useDocumentTitle } from '../../routes/useDocumentTitle';

export default function PrivacyPage() {
  useDocumentTitle('Privacy Policy');

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="glass-panel space-y-4 rounded-3xl p-6 sm:p-10">
        <Badge tone="neutral" label="Privacy & Data Transparency" />
        <h1 className="text-3xl font-semibold sm:text-4xl">Privacy Policy</h1>
        <p className="max-w-2xl text-sm text-text-muted sm:text-base">
          Plantify is built to let you browse plants, diagnose leaves, and order with Cash on Delivery without forcing you to create a customer account. Here is exactly what data we collect and why.
        </p>
        <p className="text-xs font-medium text-text-muted">
          Last updated: December 2026
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        <section className="glass-panel space-y-3 rounded-2xl p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-base text-accent-primary">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold">1. Cash on Delivery Orders</h2>
          <p className="text-sm leading-relaxed text-text-muted">
            When you place a Cash on Delivery order, we collect only the delivery details required to dispatch your plants: your full name, phone number, street address, city, and optional courier notes. We never collect credit card numbers online.
          </p>
        </section>

        <section className="glass-panel space-y-3 rounded-2xl p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-base text-accent-primary">
            <HardDrive className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold">2. Local Cart &amp; Device Storage</h2>
          <p className="text-sm leading-relaxed text-text-muted">
            Your shopping cart, recent order receipts, and recent Plant Doctor scan summaries are stored locally in your browser&apos;s <code className="rounded bg-bg-base px-1.5 py-0.5 text-xs font-semibold text-text-primary">localStorage</code> so you can pick up where you left off without signing in. You can clear this data anytime via your browser settings.
          </p>
        </section>

        <section className="glass-panel space-y-3 rounded-2xl p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-base text-accent-primary">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold">3. Plant Doctor Leaf Photos</h2>
          <p className="text-sm leading-relaxed text-text-muted">
            Photos uploaded to Plant Doctor are analyzed solely to detect Healthy foliage, Powdery Mildew, or Leaf Rust. Uploaded leaf images are resized to safe dimensions, stripped of camera GPS/EXIF metadata during processing, and never sold or shared with third-party advertisers.
          </p>
        </section>

        <section className="glass-panel space-y-3 rounded-2xl p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-base text-accent-primary">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold">4. Administrator Authentication</h2>
          <p className="text-sm leading-relaxed text-text-muted">
            Customer shopping requires no sign-in. Firebase Authentication is used strictly to verify authorized Plantify greenhouse administrators managing product inventory and order fulfillment under role-based custom claims.
          </p>
        </section>
      </div>

      <section className="glass-panel flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-accent-primary">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Questions or data removal requests?</span>
          </div>
          <p className="text-sm text-text-muted">
            Reach out to our botanical support team with your order reference ID and we will assist you promptly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent-primary px-6 py-2.5 text-sm font-semibold text-bg-surface transition-colors duration-200 hover:bg-accent-hover"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Contact Us</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
