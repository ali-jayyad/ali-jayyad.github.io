import { FormEvent, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ContactFormErrors, ContactFormValues } from '../types/portfolio';
import { ASSET_PATHS } from '../utils/assets';
import { buildMailtoUrl, validateContactForm } from '../utils/filterProjects';

const INQUIRY_TYPES = [
  'Embedded Firmware Development',
  'Hardware & PCB Design (Altium)',
  'Full-Time / Senior Role Opportunity',
  'IoT Architecture & Cloud Integration',
];

export function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    inquiryType: INQUIRY_TYPES[0],
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submittedState, setSubmittedState] = useState<{
    status: 'idle' | 'submitting' | 'sent' | 'error';
    mailtoUrl?: string;
    summaryText?: string;
    errorMessage?: string;
  }>({ status: 'idle' });
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedInquiry, setCopiedInquiry] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleCopyInquiry = async () => {
    if (!submittedState.summaryText) return;
    try {
      await navigator.clipboard.writeText(submittedState.summaryText);
      setCopiedInquiry(true);
      setTimeout(() => setCopiedInquiry(false), 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;
    const mailtoUrl = buildMailtoUrl(PROFILE.email, values);
    const summaryText = `To: ${PROFILE.email}\nFrom: ${values.name.trim()} <${values.email.trim()}>\nTopic: ${values.inquiryType}\n\n${values.message.trim()}`;

    if (endpoint && endpoint.trim().length > 0) {
      setSubmittedState({ status: 'submitting' });
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) {
          throw new Error('Endpoint returned an error');
        }
        setSubmittedState({ status: 'sent', mailtoUrl, summaryText });
      } catch {
        setSubmittedState({
          status: 'error',
          mailtoUrl,
          summaryText,
          errorMessage:
            'Direct form endpoint could not be reached. You can still open your email client or copy the message below.',
        });
      }
      return;
    }

    setSubmittedState({ status: 'sent', mailtoUrl, summaryText });
  };

  return (
    <section id="contact" className="border-b border-white/[0.08] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Direct Channels + Resume & Brief Downloads */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="font-mono text-xs font-medium tracking-wide text-[#E5A93C]">
                Contact &amp; Downloads
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 text-balance">
                Discuss a Project or Engineering Role
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Available for senior embedded firmware roles, custom hardware &amp; PCB design, and end-to-end IoT product consulting.
              </p>
            </div>

            {/* Direct Contact Details */}
            <div className="space-y-3 border-t border-white/[0.08] pt-6 text-sm">
              <div className="flex items-center justify-between gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-3 text-zinc-200 transition-colors hover:text-[#E5A93C]"
                >
                  <Mail className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  <span>{PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy Jayyad.mehmood@gmail.com to clipboard"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3 text-zinc-300 transition-colors hover:text-[#E5A93C]"
              >
                <Phone className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                <span className="font-mono tabular-nums">{PROFILE.phone}</span>
              </a>

              <div className="flex items-center gap-3 text-zinc-400">
                <MapPin className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                <span>{PROFILE.location}</span>
              </div>

              <div className="pt-1">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-mono text-[#E5A93C] hover:underline"
                >
                  <span>linkedin.com/in/{PROFILE.linkedinHandle}</span>
                </a>
              </div>
            </div>

            {/* Downloadable Documents */}
            <div className="space-y-3 border-t border-white/[0.08] pt-6">
              <h3 className="text-xs font-semibold tracking-wide text-zinc-400">
                Documents
              </h3>

              <div className="flex flex-col gap-3">
                <a
                  href={ASSET_PATHS.resumePdf}
                  download="Muhammad_Ali_Jayyad_Resume.pdf"
                  className="tactile-card-interactive flex items-center justify-between px-4 py-3 text-sm font-medium text-zinc-100"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                    <span>Download Resume (PDF)</span>
                  </span>
                  <Download className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </a>

                <a
                  href={ASSET_PATHS.projectsBriefPdf}
                  download="Muhammad_Ali_Jayyad_Projects_Brief.pdf"
                  className="tactile-card-interactive flex items-center justify-between px-4 py-3 text-sm font-medium text-zinc-100"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                    <span>Download Projects Brief (PDF)</span>
                  </span>
                  <Download className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div className="lg:col-span-7">
            <div className="tactile-card p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-zinc-50">
                Send an Inquiry
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Share project requirements, hardware/firmware scope, or hiring details.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-zinc-300">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={values.name}
                      onChange={(e) => {
                        setValues({ ...values, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      placeholder="Jane Doe"
                      aria-invalid={Boolean(errors.name)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0F] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#E5A93C] focus:outline-none"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-400">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-zinc-300">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={values.email}
                      onChange={(e) => {
                        setValues({ ...values, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      placeholder="jane@company.com"
                      aria-invalid={Boolean(errors.email)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0F] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#E5A93C] focus:outline-none"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-medium text-zinc-300">
                    Inquiry Focus
                  </label>
                  <select
                    id="contact-topic"
                    value={values.inquiryType}
                    onChange={(e) => setValues({ ...values, inquiryType: e.target.value })}
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0F] px-3.5 text-sm text-zinc-100 focus:border-[#E5A93C] focus:outline-none"
                  >
                    {INQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-zinc-300">
                    Project or Role Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={values.message}
                    onChange={(e) => {
                      setValues({ ...values, message: e.target.value });
                      if (errors.message) setErrors({ ...errors, message: undefined });
                    }}
                    placeholder="Describe your target hardware, wireless stack, timeline, or engineering role..."
                    aria-invalid={Boolean(errors.message)}
                    className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0C0F] p-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#E5A93C] focus:outline-none"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submittedState.status === 'submitting'}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-5 py-3 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-[#F0B84D] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {submittedState.status === 'submitting'
                        ? 'Preparing Inquiry...'
                        : 'Prepare & Send Inquiry'}
                    </span>
                  </button>

                  <span className="text-xs text-zinc-500">
                    Direct recipient: {PROFILE.email}
                  </span>
                </div>
              </form>

              {/* Post-Submission Action Panel */}
              {(submittedState.status === 'sent' || submittedState.status === 'error') && (
                <div
                  data-testid="contact-confirmation"
                  className="mt-6 rounded-lg border border-[#34D399]/35 bg-[#0D1512] p-4 space-y-3"
                >
                  <p className="text-sm font-medium text-zinc-100">
                    {submittedState.status === 'error'
                      ? submittedState.errorMessage
                      : 'Inquiry formatted and ready to send.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    {submittedState.mailtoUrl && (
                      <a
                        href={submittedState.mailtoUrl}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#34D399] px-4 py-2 text-xs font-semibold text-[#090A0C] transition-colors hover:bg-[#4ADE80]"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open in Email Client</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleCopyInquiry}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.14] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30"
                    >
                      {copiedInquiry ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                          <span>Message Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
