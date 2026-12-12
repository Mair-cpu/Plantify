import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, Sparkles } from 'lucide-react';
import { Badge, Button, Input } from '../../components/ui';
import { useDocumentTitle } from '../../routes/useDocumentTitle';

interface ContactFormValues {
  name: string;
  email: string;
  topic: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactFormValues, string>>;

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  topic: 'Plant Care & Remedies',
  message: '',
};

function validateContact(values: ContactFormValues): ContactErrors {
  const errors: ContactErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  const emailTrimmed = values.email.trim();
  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }
  return errors;
}

export default function ContactPage() {
  useDocumentTitle('Contact Us');
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  function updateField<K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateContact(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmittedName(values.name.trim());
    setValues(INITIAL_VALUES);
  }

  return (
    <div className="mx-auto w-full max-w-[1480px] space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="glass-panel space-y-3 rounded-3xl p-6 sm:p-10">
        <Badge tone="neutral" label="Greenhouse Support" />
        <h1 className="text-3xl font-semibold sm:text-4xl">Contact Us</h1>
        <p className="max-w-2xl text-sm text-text-muted sm:text-base">
          Need advice picking a low-light indoor plant, tracking a Cash on Delivery parcel, or choosing a treatment after a Plant Doctor leaf scan? Our horticulturists are happy to help.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:items-start">
        <aside className="space-y-4">
          <div className="glass-panel space-y-5 rounded-3xl p-6">
            <h2 className="text-xl font-semibold">Direct Channels</h2>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg-base text-accent-primary">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-text-primary">Email Support</p>
                  <p className="text-text-muted">care@plantify.garden</p>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg-base text-accent-primary">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-text-primary">Dispatch &amp; COD Helpline</p>
                  <p className="text-text-muted">+92 (42) 3578-9410</p>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg-base text-accent-primary">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-text-primary">Greenhouse Hours</p>
                  <p className="text-text-muted">Monday – Saturday, 9:00 AM – 7:00 PM</p>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg-base text-accent-primary">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-text-primary">Nursery &amp; Packing Hub</p>
                  <p className="text-text-muted">Gulberg Botanical Lane, Lahore</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="glass-panel space-y-2 rounded-2xl p-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quick Leaf Tip</span>
            </div>
            <p className="text-sm text-text-muted">
              Spotted white dusty patches or orange pustules on a leaf? Run a free instant scan in Plant Doctor before messaging so you can share the confidence score with us.
            </p>
          </div>
        </aside>

        <section aria-labelledby="contact-form-heading" className="glass-panel rounded-3xl p-6 sm:p-8">
          <h2 id="contact-form-heading" className="text-2xl font-semibold">
            Send a Message
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            We typically reply within one business day.
          </p>

          {submittedName ? (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-2xl border border-state-success/30 bg-state-success-bg p-4 text-sm text-state-success"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">
                  Thank you, {submittedName}! Your message has been received.
                </p>
                <p>
                  Our greenhouse support team will follow up at the email address you provided.
                </p>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Your name"
                name="name"
                autoComplete="name"
                required
                value={values.name}
                onChange={(event) => updateField('name', event.target.value)}
                error={errors.name}
                placeholder="e.g. Ayesha Khan"
              />

              <Input
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                onChange={(event) => updateField('email', event.target.value)}
                error={errors.email}
                placeholder="you@example.com"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-topic" className="text-sm font-medium text-text-primary">
                Topic
              </label>
              <select
                id="contact-topic"
                value={values.topic}
                onChange={(event) => updateField('topic', event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-border-default bg-bg-surface px-3.5 py-2.5 text-base text-text-primary transition-colors duration-200 hover:border-accent-hover"
              >
                <option value="Plant Care & Remedies">Plant Care &amp; Remedies</option>
                <option value="Cash on Delivery Order Inquiry">Cash on Delivery Order Inquiry</option>
                <option value="Plant Doctor Leaf Diagnosis">Plant Doctor Leaf Diagnosis</option>
                <option value="Bulk / Office Greenery">Bulk / Office Greenery</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-message" className="text-sm font-medium text-text-primary">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={values.message}
                onChange={(event) => updateField('message', event.target.value)}
                aria-invalid={errors.message ? true : undefined}
                placeholder="Tell us about your space, sunlight, order ID, or plant question..."
                className={[
                  'w-full rounded-xl border bg-bg-surface px-3.5 py-2.5 text-base text-text-primary placeholder:text-text-muted/70 transition-colors duration-200',
                  errors.message
                    ? 'border-state-error'
                    : 'border-border-default hover:border-accent-hover',
                ].join(' ')}
              />
              {errors.message ? (
                <p role="alert" className="text-sm font-medium text-state-error">
                  {errors.message}
                </p>
              ) : null}
            </div>

            <div className="pt-1">
              <Button type="submit" size="lg">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send Message</span>
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
