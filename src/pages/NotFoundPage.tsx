import { Link } from 'react-router';
import { Card } from '../components/ui';
import { useDocumentTitle } from '../routes/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <Card padding="lg" className="space-y-4 text-center">
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="text-text-muted">
          That garden path does not exist. Let&apos;s head back to the home page.
        </p>
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent-primary px-6 py-2.5 text-sm font-medium text-bg-surface transition-colors duration-200 hover:bg-accent-hover"
        >
          Back to Home
        </Link>
      </Card>
    </div>
  );
}
